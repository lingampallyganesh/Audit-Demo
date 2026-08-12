from __future__ import annotations

from io import BytesIO

import pandas as pd
from fastapi import HTTPException, UploadFile, status


COLUMN_ALIASES = {
    "invoice_date": {"date", "billdate", "entrydate", "invoicedate", "transactiondate"},
    "voucher_no": {"voucher", "voucherno", "voucher_number", "billno", "invoiceno", "documentno"},
    "party_name": {"nameoftheparty", "partyname", "customername", "party"},
    "sales_account": {"salesaccount", "saleaccount", "ledger", "ledgername", "salesledger"},
    "other_account": {"otheraccount", "otherledger", "otherledgername"},
    "product": {"product", "item", "stockitem", "description", "productname"},
    "uom": {"uom", "unit", "unitofmeasure"},
    "quantity": {"quantity", "qty", "grossweight", "weight"},
    "free_quantity": {"freequantity", "freeqty"},
    "unit_rate": {"rate", "unitrate", "price", "perunitrate"},
    "gross_amount": {"grossamount", "amount", "lineamount", "totalamount"},
    "cgst": {"cgst"},
    "sgst": {"sgst"},
    "igst": {"igst"},
    "gst_amount": {"gstamount", "totaltax", "taxamount"},
    "net_amount": {"netamount", "ledgeramount", "ledgervalue"},
    "manual_gross_weight": {"manualgrosswt", "manualgrossweight"},
    "auto_gross_weight": {"autogrosswt", "autogrossweight"},
    "gross_weight_difference": {"differenceingrosswt", "grossweightdifference", "differencegrosswt"},
    "pan": {"pan", "pannumber"},
    "address_proof": {"addressproof", "idproof"},
    "address": {"address"},
}

REQUIRED_COLUMNS = {"invoice_date", "voucher_no", "product", "quantity", "unit_rate"}


def _normalize_header(value: str) -> str:
    return "".join(character for character in value.lower().strip() if character.isalnum())


def _rename_columns(dataframe: pd.DataFrame) -> pd.DataFrame:
    rename_map: dict[str, str] = {}
    for column in dataframe.columns:
        normalized = _normalize_header(str(column))
        for canonical, aliases in COLUMN_ALIASES.items():
            if normalized in aliases:
                rename_map[column] = canonical
                break

    return dataframe.rename(columns=rename_map)


def _header_score(row: pd.Series) -> int:
    normalized_values = {_normalize_header(str(value)) for value in row.tolist() if str(value).strip() and str(value) != "nan"}
    score = 0
    for aliases in COLUMN_ALIASES.values():
        if normalized_values.intersection(aliases):
            score += 1
    return score


def _promote_detected_header(dataframe: pd.DataFrame) -> pd.DataFrame:
    if dataframe.empty:
        return dataframe

    best_index = 0
    best_score = -1
    scan_limit = min(len(dataframe.index), 15)

    for index in range(scan_limit):
        score = _header_score(dataframe.iloc[index])
        if score > best_score:
            best_score = score
            best_index = index

    if best_score < 4:
        return dataframe

    header_row = dataframe.iloc[best_index].fillna("").astype(str).tolist()
    trimmed = dataframe.iloc[best_index + 1 :].copy()
    trimmed.columns = header_row
    return trimmed.reset_index(drop=True)


def load_upload_to_dataframe(upload: UploadFile) -> pd.DataFrame:
    suffix = upload.filename.rsplit(".", 1)[-1].lower() if upload.filename and "." in upload.filename else ""
    payload = upload.file.read()
    buffer = BytesIO(payload)

    try:
        if suffix == "csv":
            dataframe = pd.read_csv(buffer)
        else:
            workbook = pd.ExcelFile(buffer)
            dataframe = pd.DataFrame()
            for sheet_name in workbook.sheet_names:
                sheet = workbook.parse(sheet_name, header=None)
                if not sheet.dropna(how="all").empty:
                    dataframe = _promote_detected_header(sheet)
                    break
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unable to read the uploaded file: {exc}",
        ) from exc

    dataframe = _rename_columns(dataframe)
    dataframe = dataframe.dropna(how="all")
    dataframe = dataframe.loc[:, ~dataframe.columns.duplicated()]

    missing = sorted(REQUIRED_COLUMNS.difference(dataframe.columns))
    if missing:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail={
                "message": "Required columns are missing from the upload.",
                "missing_columns": missing,
            },
        )

    return dataframe.reset_index(drop=True)
