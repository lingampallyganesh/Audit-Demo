from __future__ import annotations

import json
from pathlib import Path

import pandas as pd
from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.core.config import REPORTS_DIR, settings
from app.core.database import get_session
from app.models.audit_run import AuditRun
from app.schemas.validation import AuditRowPage, AuditRunDetail, AuditedRowItem
from app.services.audit_catalog import AUDIT_CATALOG
from app.services.audit_engine import validate_ledger
from app.services.excel_loader import load_upload_to_dataframe
from app.services.export_service import write_audit_reports


router = APIRouter(prefix="/audit-runs", tags=["audit-runs"])


def _build_run_detail(run: AuditRun) -> AuditRunDetail:
    payload = json.loads(run.summary_json)
    return AuditRunDetail(
        run_id=run.id,
        audit_type=run.audit_type,
        source_filename=run.source_filename,
        total_rows=run.total_rows,
        flagged_rows=run.flagged_rows,
        error_count=run.error_count,
        warning_count=run.warning_count,
        range_deviation_count=run.range_deviation_count,
        compliance_percentage=run.compliance_percentage,
        preview_exceptions=payload.get("preview_exceptions", []),
        data_separation=payload.get(
            "data_separation",
            {
                "valid_rows": {"count": 0, "preview": []},
                "error_rows": {"count": 0, "preview": []},
                "warning_rows": {"count": 0, "preview": []},
            },
        ),
        created_at=run.created_at,
        csv_export_url=f"{settings.api_prefix}/audit-runs/{run.id}/export?format=csv",
        xlsx_export_url=f"{settings.api_prefix}/audit-runs/{run.id}/export?format=xlsx",
        pdf_export_url=f"{settings.api_prefix}/audit-runs/{run.id}/export?format=pdf",
    )


@router.post("", response_model=AuditRunDetail, status_code=status.HTTP_201_CREATED)
def create_audit_run(
    audit_type: str = Form(...),
    file: UploadFile = File(...),
    session: Session = Depends(get_session),
) -> AuditRunDetail:
    if audit_type not in AUDIT_CATALOG:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Unknown audit type.")

    dataframe = load_upload_to_dataframe(file)
    result = validate_ledger(session, audit_type, dataframe)

    run = AuditRun(
        audit_type=audit_type,
        source_filename=file.filename or "uploaded-ledger",
        total_rows=result.total_rows,
        flagged_rows=result.flagged_rows,
        error_count=result.error_count,
        warning_count=result.warning_count,
        range_deviation_count=result.range_deviation_count,
        compliance_percentage=result.compliance_percentage,
        summary_json=json.dumps(
            {
                "preview_exceptions": result.preview_exceptions,
                "data_separation": {
                    "valid_rows": {
                        "count": len(result.valid_rows),
                        "preview": result.valid_rows[: settings.max_preview_rows],
                    },
                    "error_rows": {
                        "count": len(result.error_rows),
                        "preview": result.error_rows[: settings.max_preview_rows],
                    },
                    "warning_rows": {
                        "count": len(result.warning_rows),
                        "preview": result.warning_rows[: settings.max_preview_rows],
                    },
                },
            }
        ),
        report_csv_path="",
        report_xlsx_path="",
    )
    session.add(run)
    session.flush()

    report_dir = REPORTS_DIR / run.id
    csv_path, xlsx_path, _pdf_path = write_audit_reports(
        report_dir,
        result.full_exceptions,
        result.valid_rows,
        result.error_rows,
        result.warning_rows,
    )
    run.report_csv_path = str(csv_path)
    run.report_xlsx_path = str(xlsx_path)
    session.commit()
    session.refresh(run)

    return _build_run_detail(run)


@router.get("/{run_id}", response_model=AuditRunDetail)
def get_audit_run(run_id: str, session: Session = Depends(get_session)) -> AuditRunDetail:
    run = session.get(AuditRun, run_id)
    if run is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Audit run not found.")
    return _build_run_detail(run)


@router.get("/{run_id}/rows", response_model=AuditRowPage)
def get_audit_rows(
    run_id: str,
    bucket: str = Query(..., pattern="^(valid|error|warning)$"),
    offset: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    session: Session = Depends(get_session),
) -> AuditRowPage:
    run = session.get(AuditRun, run_id)
    if run is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Audit run not found.")

    rows_path = Path(run.report_csv_path).parent / f"{bucket}_rows.csv"
    if not rows_path.exists():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Separated audit data is not available for this run.")

    try:
        dataframe = pd.read_csv(rows_path)
    except pd.errors.EmptyDataError:
        dataframe = pd.DataFrame()
    total_rows = len(dataframe.index)
    page = dataframe.iloc[offset : offset + limit]
    page = page.where(pd.notna(page), None)
    records = page.to_dict(orient="records")
    for record in records:
        raw_codes = record.get("issue_codes")
        if isinstance(raw_codes, str) and raw_codes:
            record["issue_codes"] = json.loads(raw_codes)
        elif not isinstance(raw_codes, list):
            record["issue_codes"] = []

    return AuditRowPage(
        run_id=run_id,
        bucket=bucket,
        total_rows=total_rows,
        offset=offset,
        limit=limit,
        items=[AuditedRowItem.model_validate(record) for record in records],
    )


@router.get("/{run_id}/export")
def export_audit_run(
    run_id: str,
    format: str = Query("csv", pattern="^(csv|xlsx|pdf)$"),
    session: Session = Depends(get_session),
) -> FileResponse:
    run = session.get(AuditRun, run_id)
    if run is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Audit run not found.")

    if format == "csv":
        target = Path(run.report_csv_path)
        media_type = "text/csv"
    elif format == "xlsx":
        target = Path(run.report_xlsx_path)
        media_type = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    else:
        target = Path(run.report_csv_path).parent / "exceptions.pdf"
        media_type = "application/pdf"
    if not target.exists():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Requested export file is missing.")

    return FileResponse(path=target, media_type=media_type, filename=f"audit-exceptions-{run_id}.{format}")
