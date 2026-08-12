from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
from typing import Any

import pandas as pd
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.rate_master import RateMaster
from app.services.account_mapping import normalize_text, product_matches_sales_account
from app.services.rate_store import get_rate_lookup


@dataclass
class ValidationResult:
    total_rows: int
    flagged_rows: int
    error_count: int
    warning_count: int
    range_deviation_count: int
    compliance_percentage: float
    preview_exceptions: list[dict[str, Any]]
    full_exceptions: list[dict[str, Any]]
    valid_rows: list[dict[str, Any]]
    error_rows: list[dict[str, Any]]
    warning_rows: list[dict[str, Any]]


def _safe_date(value: Any) -> str | None:
    if pd.isna(value):
        return None
    if isinstance(value, pd.Timestamp):
        return value.strftime("%Y-%m-%d")
    if isinstance(value, datetime):
        return value.strftime("%Y-%m-%d")
    return str(value)


def _to_float(value: Any) -> float | None:
    if pd.isna(value):
        return None
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def _to_string(value: Any) -> str | None:
    if value is None or pd.isna(value):
        return None
    return str(value).strip()


def _build_exception(
    row_number: int,
    severity: str,
    issue_code: str,
    message: str,
    row: pd.Series,
    rate: RateMaster | None = None,
) -> dict[str, Any]:
    return {
        "row_number": row_number,
        "severity": severity,
        "issue_code": issue_code,
        "message": message,
        "voucher_no": _to_string(row.get("voucher_no")),
        "sales_account": _to_string(row.get("sales_account")),
        "other_account": _to_string(row.get("other_account")),
        "product": _to_string(row.get("product")),
        "uom": _to_string(row.get("uom")),
        "invoice_date": _safe_date(row.get("invoice_date")),
        "quantity": _to_float(row.get("quantity")),
        "unit_rate": _to_float(row.get("unit_rate")),
        "expected_min_rate": rate.allowed_min_value if rate else None,
        "expected_max_rate": rate.allowed_max_value if rate else None,
    }


def _build_audited_row(row: pd.Series, issues: list[dict[str, Any]]) -> dict[str, Any]:
    severity = "valid"
    if any(issue["severity"] == "error" for issue in issues):
        severity = "error"
    elif issues:
        severity = "warning"

    return {
        "row_number": int(row["row_number"]),
        "status": severity,
        "invoice_date": _safe_date(row.get("invoice_date")),
        "voucher_no": _to_string(row.get("voucher_no")),
        "sales_account": _to_string(row.get("sales_account")),
        "other_account": _to_string(row.get("other_account")),
        "product": _to_string(row.get("product")),
        "uom": _to_string(row.get("uom")),
        "quantity": _to_float(row.get("quantity_num")),
        "unit_rate": _to_float(row.get("unit_rate_num")),
        "gross_amount": _to_float(row.get("gross_amount_num")),
        "net_amount": _to_float(row.get("net_amount_num")),
        "issue_codes": sorted({issue["issue_code"] for issue in issues}),
    }


def validate_ledger(session: Session, audit_type: str, dataframe: pd.DataFrame) -> ValidationResult:
    data = dataframe.copy()
    data["row_number"] = data.index + 2
    data["product_key"] = data["product"].apply(lambda value: normalize_text(str(value)))
    data["voucher_key"] = data["voucher_no"].astype(str).str.strip().str.upper()
    data["quantity_num"] = pd.to_numeric(data["quantity"], errors="coerce")
    data["unit_rate_num"] = pd.to_numeric(data["unit_rate"], errors="coerce")

    numeric_columns = [
        "gross_amount",
        "net_amount",
        "cgst",
        "sgst",
        "igst",
        "gst_amount",
        "manual_gross_weight",
        "auto_gross_weight",
    ]
    for column in numeric_columns:
        data[f"{column}_num"] = pd.to_numeric(data[column], errors="coerce") if column in data.columns else pd.NA

    lookup = get_rate_lookup(session, audit_type)
    exceptions: list[dict[str, Any]] = []

    duplicate_mask = data.duplicated(subset=["invoice_date", "voucher_key", "product_key"], keep=False)
    for _, row in data.loc[duplicate_mask].iterrows():
        exceptions.append(
            _build_exception(
                row_number=int(row["row_number"]),
                severity="error",
                issue_code="DUPLICATE_ROW",
                message="Duplicate invoice date, voucher number, and product combination detected.",
                row=row,
            )
        )

    for _, row in data.iterrows():
        row_number = int(row["row_number"])
        rate = lookup.get(row["product_key"])
        quantity = _to_float(row["quantity_num"])
        unit_rate = _to_float(row["unit_rate_num"])
        gross_amount = _to_float(row["gross_amount_num"])
        net_amount = _to_float(row["net_amount_num"])
        sales_account = _to_string(row.get("sales_account")) or ""

        if quantity is None or quantity <= 0:
            exceptions.append(_build_exception(row_number, "error", "INVALID_QUANTITY", "Quantity must be a positive numeric value.", row, rate))

        if unit_rate is None or unit_rate <= 0:
            exceptions.append(_build_exception(row_number, "error", "INVALID_UNIT_RATE", "Unit rate must be a positive numeric value.", row, rate))

        if sales_account and not product_matches_sales_account(audit_type, sales_account, str(row.get("product", ""))):
            exceptions.append(
                _build_exception(
                    row_number,
                    "error",
                    "ACCOUNT_PRODUCT_MISMATCH",
                    "Product is not allowed for the provided sales account according to the master mapping.",
                    row,
                    rate,
                )
            )

        if rate is None:
            exceptions.append(
                _build_exception(
                    row_number,
                    "error",
                    "UNKNOWN_PRODUCT",
                    "No configured rate master was found for this product.",
                    row,
                )
            )
            continue

        if unit_rate is not None and rate.allowed_min_value is not None and unit_rate < rate.allowed_min_value:
            exceptions.append(
                _build_exception(
                    row_number,
                    "warning",
                    "RATE_OUT_OF_RANGE",
                    "Unit rate is below the configured minimum allowed rate.",
                    row,
                    rate,
                )
            )

        if (
            unit_rate is not None
            and rate.allowed_max_value is not None
            and not rate.open_ended_upper
            and unit_rate > rate.allowed_max_value
        ):
            exceptions.append(
                _build_exception(
                    row_number,
                    "warning",
                    "RATE_OUT_OF_RANGE",
                    "Unit rate is above the configured maximum allowed rate.",
                    row,
                    rate,
                )
            )

        if quantity is not None and unit_rate is not None and gross_amount is not None:
            calculated_gross = quantity * unit_rate
            if abs(calculated_gross - gross_amount) > settings.amount_tolerance:
                exceptions.append(
                    _build_exception(
                        row_number,
                        "error",
                        "GROSS_AMOUNT_MISMATCH",
                        "Quantity multiplied by unit rate does not match gross amount.",
                        row,
                        rate,
                    )
                )

        gst_amount = _to_float(row["gst_amount_num"])
        tax_total = gst_amount if gst_amount is not None else sum(
            value or 0.0 for value in [_to_float(row["cgst_num"]), _to_float(row["sgst_num"]), _to_float(row["igst_num"])]
        )
        if gross_amount is not None and net_amount is not None and abs((gross_amount + tax_total) - net_amount) > settings.amount_tolerance:
            exceptions.append(
                _build_exception(
                    row_number,
                    "error",
                    "NET_AMOUNT_MISMATCH",
                    "Gross amount plus tax does not match the net amount.",
                    row,
                    rate,
                )
            )

        manual_weight = _to_float(row["manual_gross_weight_num"])
        auto_weight = _to_float(row["auto_gross_weight_num"])
        if manual_weight is not None and auto_weight is not None and abs(manual_weight - auto_weight) > settings.weight_tolerance:
            exceptions.append(
                _build_exception(
                    row_number,
                    "warning",
                    "GROSS_WEIGHT_MISMATCH",
                    "Manual gross weight and auto gross weight differ beyond tolerance.",
                    row,
                    rate,
                )
            )

    issues_by_row: dict[int, list[dict[str, Any]]] = {}
    for exception in exceptions:
        issues_by_row.setdefault(exception["row_number"], []).append(exception)

    valid_rows: list[dict[str, Any]] = []
    error_rows: list[dict[str, Any]] = []
    warning_rows: list[dict[str, Any]] = []
    for _, row in data.iterrows():
        audited_row = _build_audited_row(row, issues_by_row.get(int(row["row_number"]), []))
        if audited_row["status"] == "error":
            error_rows.append(audited_row)
        elif audited_row["status"] == "warning":
            warning_rows.append(audited_row)
        else:
            valid_rows.append(audited_row)

    flagged_rows = len(error_rows) + len(warning_rows)
    error_count = sum(1 for item in exceptions if item["severity"] == "error")
    warning_count = sum(1 for item in exceptions if item["severity"] == "warning")
    range_deviation_count = sum(1 for item in exceptions if item["issue_code"] == "RATE_OUT_OF_RANGE")
    total_rows = len(data.index)
    compliance = 100.0 if total_rows == 0 else round((len(valid_rows) / total_rows) * 100, 2)

    return ValidationResult(
        total_rows=total_rows,
        flagged_rows=flagged_rows,
        error_count=error_count,
        warning_count=warning_count,
        range_deviation_count=range_deviation_count,
        compliance_percentage=compliance,
        preview_exceptions=exceptions[: settings.max_preview_rows],
        full_exceptions=exceptions,
        valid_rows=valid_rows,
        error_rows=error_rows,
        warning_rows=warning_rows,
    )
