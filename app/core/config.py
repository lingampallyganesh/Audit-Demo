from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path


ROOT_DIR = Path(__file__).resolve().parents[2]
STORAGE_DIR = ROOT_DIR / "storage"
REPORTS_DIR = STORAGE_DIR / "reports"
DEFAULT_FRONTEND_DIR = ROOT_DIR.parent / "new audit"


@dataclass(frozen=True)
class Settings:
    project_name: str = "HAA Enterprise Audit Backend"
    api_prefix: str = "/api/v1"
    database_url: str = os.getenv(
        "DATABASE_URL",
        f"sqlite:///{(STORAGE_DIR / 'audit.db').as_posix()}",
    )
    frontend_dir: Path | None = (
        Path(os.getenv("FRONTEND_DIR"))
        if os.getenv("FRONTEND_DIR")
        else DEFAULT_FRONTEND_DIR
    )
    cors_origins: list[str] = tuple(
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS",
            "http://localhost:3000,http://127.0.0.1:3000,http://localhost:5500,http://127.0.0.1:5500,http://localhost:5501,http://127.0.0.1:5501",
        ).split(",")
        if origin.strip()
    )
    max_preview_rows: int = int(os.getenv("MAX_PREVIEW_ROWS", "100"))
    amount_tolerance: float = float(os.getenv("AMOUNT_TOLERANCE", "1.0"))
    weight_tolerance: float = float(os.getenv("WEIGHT_TOLERANCE", "0.05"))


settings = Settings()

STORAGE_DIR.mkdir(parents=True, exist_ok=True)
REPORTS_DIR.mkdir(parents=True, exist_ok=True)
