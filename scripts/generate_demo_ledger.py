from __future__ import annotations

from pathlib import Path
from xml.sax.saxutils import escape
from zipfile import ZIP_DEFLATED, ZipFile


HEADERS = [
    "SNo",
    "Date",
    "Voucher No",
    "Name of the Party",
    "Sales Account",
    "Other Account",
    "Product",
    "UOM",
    "Quantity",
    "Free Quantity",
    "Unit Rate",
    "Gross Amount",
    "CGST",
    "SGST",
    "IGST",
    "GST Amount",
    "Net Amount",
    "Manual Gross Wt.",
    "Auto Gross Wt.",
    "Difference in Gross wt",
    "PAN",
    "Address Proof",
    "Address",
]

ROWS = [
    [1, "01/04/2026", "V001", "Aarav Jewels", "Gold Sales Account - 14K", "Sales", "Gold Ornaments 14K", "GRAMS", 2, 0, 9000, 18000, 270, 270, 0, 540, 18540, 20, 20, 0, "ABCDE1234F", "PAN Card", "Hyderabad"],
    [2, "02/04/2026", "V002", "Aarav Jewels", "Gold Sales Account - 22K", "Sales", "Gold Ornaments 22K", "GRAMS", 1, 0, 20000, 20000, 300, 300, 0, 600, 20600, 10, 10, 0, "ABCDE1234F", "PAN Card", "Hyderabad"],
    [3, "03/04/2026", "V003", "Aarav Jewels", "Gold Sales Account - 14K", "Sales", "Gold Ornaments 18K", "GRAMS", 1, 0, 12000, 12000, 180, 180, 0, 360, 12360, 10, 10, 0, "ABCDE1234F", "PAN Card", "Hyderabad"],
    [4, "04/04/2026", "V004", "Aarav Jewels", "Gold Sales Account - 14K", "Sales", "Gold Ornaments 14K", "GRAMS", 1, 0, 9000, 8000, 120, 120, 0, 240, 8240, 10, 10, 0, "ABCDE1234F", "PAN Card", "Hyderabad"],
    [5, "05/04/2026", "V005", "Aarav Jewels", "Gold Sales Account - 14K", "Sales", "Gold Ornaments 14K", "GRAMS", 1, 0, 9000, 9000, 135, 135, 0, 270, 9000, 10, 10, 0, "ABCDE1234F", "PAN Card", "Hyderabad"],
    [6, "06/04/2026", "V006", "Aarav Jewels", "Silver Sales Account", "Sales", "Silver Articles", "GRAMS", 100, 0, 180, 18000, 270, 270, 0, 540, 18540, 100, 90, 10, "ABCDE1234F", "PAN Card", "Hyderabad"],
    [7, "01/04/2026", "V001", "Aarav Jewels", "Gold Sales Account - 14K", "Sales", "Gold Ornaments 14K", "GRAMS", 2, 0, 9000, 18000, 270, 270, 0, 540, 18540, 20, 20, 0, "ABCDE1234F", "PAN Card", "Hyderabad"],
    [8, "07/04/2026", "V007", "Aarav Jewels", "Gold Sales Account - 14K", "Sales", "Unknown Gold Product", "GRAMS", 1, 0, 9000, 9000, 135, 135, 0, 270, 9270, 10, 10, 0, "ABCDE1234F", "PAN Card", "Hyderabad"],
    [9, "08/04/2026", "V008", "Aarav Jewels", "Gold Sales Account - Jadau", "Sales", "Gold Ornaments Jadau", "GRAMS", 1, 0, 15000, 15000, 225, 225, 0, 450, 15450, 10, 10, 0, "ABCDE1234F", "PAN Card", "Hyderabad"],
]


def column_name(index: int) -> str:
    name = ""
    while index:
        index, remainder = divmod(index - 1, 26)
        name = chr(65 + remainder) + name
    return name


def cell_xml(reference: str, value: object) -> str:
    if isinstance(value, (int, float)):
        return f'<c r="{reference}"><v>{value}</v></c>'
    return f'<c r="{reference}" t="inlineStr"><is><t>{escape(str(value))}</t></is></c>'


def row_xml(row_number: int, values: list[object]) -> str:
    cells = [cell_xml(f"{column_name(index)}{row_number}", value) for index, value in enumerate(values, start=1)]
    return f'<row r="{row_number}">{"".join(cells)}</row>'


def build_workbook(path: Path) -> None:
    title_rows = [
        ["HAA ENTERPRISE AUDIT SUITE"],
        ["Demo Dataset - Gold and Silver Rate & Ledger Audit"],
        ["Upload this file after selecting Gold and Silver in the frontend."],
        ["Rows intentionally include valid, error, and warning scenarios."],
        HEADERS,
    ]
    sheet_rows = [row_xml(index, values) for index, values in enumerate(title_rows, start=1)]
    sheet_rows.extend(row_xml(index, values) for index, values in enumerate(ROWS, start=6))
    worksheet = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
        f'<sheetData>{"".join(sheet_rows)}</sheetData>'
        '</worksheet>'
    )

    files = {
        "[Content_Types].xml": (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
            '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            '<Default Extension="xml" ContentType="application/xml"/>'
            '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
            '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
            '</Types>'
        ),
        "_rels/.rels": (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
            '</Relationships>'
        ),
        "xl/workbook.xml": (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
            'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
            '<sheets><sheet name="Gold Silver Demo" sheetId="1" r:id="rId1"/></sheets>'
            '</workbook>'
        ),
        "xl/_rels/workbook.xml.rels": (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
            '</Relationships>'
        ),
        "xl/worksheets/sheet1.xml": worksheet,
    }

    with ZipFile(path, "w", ZIP_DEFLATED) as workbook:
        for filename, content in files.items():
            workbook.writestr(filename, content)


if __name__ == "__main__":
    output_dir = Path(__file__).resolve().parents[1] / "storage" / "sample-data"
    output_dir.mkdir(parents=True, exist_ok=True)
    output_path = output_dir / "gold_silver_audit_demo.xlsx"
    build_workbook(output_path)
    print(output_path)
