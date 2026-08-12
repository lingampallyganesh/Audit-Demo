from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, Field


class ValidationExceptionItem(BaseModel):
    row_number: int
    severity: str
    issue_code: str
    message: str
    voucher_no: str | None = None
    sales_account: str | None = None
    other_account: str | None = None
    product: str | None = None
    uom: str | None = None
    invoice_date: str | None = None
    quantity: float | None = None
    unit_rate: float | None = None
    expected_min_rate: float | None = None
    expected_max_rate: float | None = None


class AuditedRowItem(BaseModel):
    row_number: int
    status: str
    invoice_date: str | None = None
    voucher_no: str | None = None
    sales_account: str | None = None
    other_account: str | None = None
    product: str | None = None
    uom: str | None = None
    quantity: float | None = None
    unit_rate: float | None = None
    gross_amount: float | None = None
    net_amount: float | None = None
    issue_codes: list[str] = Field(default_factory=list)


class AuditDataBucket(BaseModel):
    count: int
    preview: list[AuditedRowItem]


class AuditDataSeparation(BaseModel):
    valid_rows: AuditDataBucket
    error_rows: AuditDataBucket
    warning_rows: AuditDataBucket


class ValidationRequestSummary(BaseModel):
    run_id: str
    audit_type: str
    source_filename: str
    total_rows: int
    flagged_rows: int
    error_count: int
    warning_count: int
    range_deviation_count: int
    compliance_percentage: float = Field(ge=0, le=100)
    preview_exceptions: list[ValidationExceptionItem]
    data_separation: AuditDataSeparation


class AuditRunDetail(ValidationRequestSummary):
    created_at: datetime
    csv_export_url: str
    xlsx_export_url: str
    pdf_export_url: str


class AuditRowPage(BaseModel):
    run_id: str
    bucket: str
    total_rows: int
    offset: int
    limit: int
    items: list[AuditedRowItem]
