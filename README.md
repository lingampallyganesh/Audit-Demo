# HAA Enterprise Audit Backend

FastAPI demo backend for the frontend in `C:\Users\ganes\OneDrive\Desktop\new audit`.

## What it does

- Serves audit metadata and rate master records.
- Accepts ledger uploads and validates them against configured rate slabs.
- Flags unknown products, invalid quantities, invalid rates, range deviations, gross amount mismatches, and ledger mismatches.
- Stores audit run summaries and generates CSV/XLSX/PDF exception reports.
- Separates uploaded data into valid rows, error rows, and warning rows for frontend display.
- Can serve the existing frontend from the path configured in `FRONTEND_DIR`; no frontend files are stored in this backend project.

## Project structure

```text
app/
  api/routes/        FastAPI route modules
  core/              settings and database setup
  data/              seed data
  models/            SQLAlchemy models
  schemas/           request/response models
  services/          audit engine, Excel loading, rate store, exports
storage/
  reports/           generated exception files
tests/
```

## Install

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

## Run

```bash
uvicorn app.main:app --reload
```

Open:

- API docs: `http://127.0.0.1:8000/docs`
- Frontend: `http://127.0.0.1:8000/`

## Main endpoints

- `GET /api/v1/health`
- `GET /api/v1/audits`
- `GET /api/v1/rates/{audit_type}`
- `PUT /api/v1/rates/{audit_type}`
- `POST /api/v1/audit-runs`
- `GET /api/v1/audit-runs/{run_id}`
- `GET /api/v1/audit-runs/{run_id}/rows?bucket=valid|error|warning&offset=0&limit=100`
- `GET /api/v1/audit-runs/{run_id}/export?format=csv`
- `GET /api/v1/audit-runs/{run_id}/export?format=xlsx`
- `GET /api/v1/audit-runs/{run_id}/export?format=pdf`

## Upload format

Required columns:

- `invoice_date`
- `voucher_no`
- `product`
- `quantity`
- `unit_rate`

Optional columns:

- `gross_amount`
- `net_amount`
- `sales_account`
- `other_account`
- `cgst`, `sgst`, `igst`, `gst_amount`
- `manual_gross_weight`, `auto_gross_weight`

The loader detects header rows that appear after title rows and accepts common aliases like `date`, `voucher`, `item`, `qty`, `rate`, `amount`, `sales account`, and `net amount`.

## Separated upload data

After `POST /api/v1/audit-runs`, the response includes `data_separation` with counts and previews for `valid_rows`, `error_rows`, and `warning_rows`. Use the rows endpoint to load additional records page by page for the frontend table.
