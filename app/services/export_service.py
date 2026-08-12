from __future__ import annotations

import json
from pathlib import Path

import pandas as pd


def _rows_to_dataframe(rows: list[dict]) -> pd.DataFrame:
    dataframe = pd.DataFrame(rows)
    if "issue_codes" in dataframe.columns:
        dataframe["issue_codes"] = dataframe["issue_codes"].apply(json.dumps)
    return dataframe


def _pdf_escape(value: object) -> str:
    return str(value).replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")


def _write_pdf(path: Path, title: str, rows: list[dict]) -> None:
    """Write a small dependency-free PDF summary for local report downloads."""
    lines = [title, "", "Row | Status | Issue | Product | UOM | Quantity | Unit rate"]
    for row in rows:
        issue = row.get("issue_code") or ", ".join(row.get("issue_codes", []))
        lines.append(
            " | ".join(
                str(value)
                for value in [
                    row.get("row_number", ""),
                    row.get("severity") or row.get("status", ""),
                    issue or "Valid",
                    row.get("product", ""),
                    row.get("uom", ""),
                    row.get("quantity", ""),
                    row.get("unit_rate", ""),
                ]
            )[:150]
        )

    pages = [lines[index : index + 48] for index in range(0, len(lines), 48)] or [[]]
    objects: list[bytes] = []
    objects.append(b"<< /Type /Catalog /Pages 2 0 R >>")
    page_ids = [4 + index * 2 for index in range(len(pages))]
    content_ids = [page_id + 1 for page_id in page_ids]
    kids = " ".join(f"{page_id} 0 R" for page_id in page_ids)
    objects.append(f"<< /Type /Pages /Kids [{kids}] /Count {len(page_ids)} >>".encode())
    objects.append(b"<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>")

    for page_id, content_id, page_lines in zip(page_ids, content_ids, pages):
        stream_lines = ["BT", "/F1 7 Tf", "36 756 Td", "10 TL"]
        for line in page_lines:
            stream_lines.append(f"({_pdf_escape(line)}) Tj T*" )
        stream_lines.append("ET")
        stream = "\n".join(stream_lines).encode("latin-1", errors="replace")
        objects.append(
            f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents {content_id} 0 R >>".encode()
        )
        objects.append(f"<< /Length {len(stream)} >>\nstream\n".encode() + stream + b"\nendstream")

    output = bytearray(b"%PDF-1.4\n")
    offsets = [0]
    for object_id, body in enumerate(objects, start=1):
        offsets.append(len(output))
        output.extend(f"{object_id} 0 obj\n".encode())
        output.extend(body)
        output.extend(b"\nendobj\n")
    xref_offset = len(output)
    output.extend(f"xref\n0 {len(objects) + 1}\n".encode())
    output.extend(b"0000000000 65535 f \n")
    for offset in offsets[1:]:
        output.extend(f"{offset:010d} 00000 n \n".encode())
    output.extend(
        f"trailer\n<< /Size {len(objects) + 1} /Root 1 0 R >>\nstartxref\n{xref_offset}\n%%EOF\n".encode()
    )
    path.write_bytes(output)


def write_audit_reports(
    report_dir: Path,
    exceptions: list[dict],
    valid_rows: list[dict],
    error_rows: list[dict],
    warning_rows: list[dict],
) -> tuple[Path, Path, Path]:
    report_dir.mkdir(parents=True, exist_ok=True)
    dataframe = _rows_to_dataframe(exceptions)

    csv_path = report_dir / "exceptions.csv"
    xlsx_path = report_dir / "exceptions.xlsx"
    pdf_path = report_dir / "exceptions.pdf"

    dataframe.to_csv(csv_path, index=False)
    dataframe.to_excel(xlsx_path, index=False)
    _write_pdf(pdf_path, "HAA Audit Exception Report", exceptions)

    for bucket, rows in {
        "valid": valid_rows,
        "error": error_rows,
        "warning": warning_rows,
    }.items():
        _rows_to_dataframe(rows).to_csv(report_dir / f"{bucket}_rows.csv", index=False)

    return csv_path, xlsx_path, pdf_path
