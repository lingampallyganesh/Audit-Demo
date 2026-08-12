from __future__ import annotations

import json
import re
import unicodedata
from dataclasses import dataclass
from pathlib import Path


MAPPING_PATH = Path(__file__).resolve().parents[1] / "data" / "account_product_mapping.json"


def normalize_text(value: str) -> str:
    cleaned = unicodedata.normalize("NFKD", value or "")
    cleaned = cleaned.replace("\u200b", "")
    cleaned = cleaned.replace("–", " ")
    cleaned = cleaned.replace("-", " ")
    cleaned = cleaned.replace("`", "")
    cleaned = cleaned.upper()
    cleaned = re.sub(r"[^A-Z0-9]+", " ", cleaned)
    return re.sub(r"\s+", " ", cleaned).strip()


@dataclass(frozen=True)
class AccountPattern:
    audit_type: str
    sales_account: str
    patterns: list[str]


def load_account_patterns() -> list[AccountPattern]:
    raw_items = json.loads(MAPPING_PATH.read_text(encoding="utf-8"))
    return [AccountPattern(**item) for item in raw_items]


ACCOUNT_PATTERNS = load_account_patterns()


def _matches_single_pattern(product: str, pattern: str) -> bool:
    normalized_product = normalize_text(product)
    normalized_pattern = normalize_text(pattern)

    if "NUMBER" in normalized_pattern.split():
        regex = "^" + re.escape(normalized_pattern).replace("NUMBER", r"\d+(?:\.\d+)?") + "$"
        return re.match(regex, normalized_product) is not None

    if normalized_pattern == "DI BEADS 1 2 3":
        return normalized_product in {"DI BEADS", "DI BEADS 1", "DI BEADS 2", "DI BEADS 3"}

    if normalized_pattern == "DI RC 3 4 18 20":
        return normalized_product in {"DI RC 3", "DI RC 4", "DI RC 18", "DI RC 20"}

    if normalized_pattern in {"BLACK BEADS", "DORI", "KUNDAN", "LAC", "NAIL"}:
        return normalized_product in {normalized_pattern, f"0 1 {normalized_pattern}"}

    if normalized_pattern == "WAX DORI ETC":
        return normalized_product in {"WAX DORI ETC", "0 1 WAX DORI ETC"}

    return normalized_product == normalized_pattern


def product_matches_sales_account(audit_type: str, sales_account: str, product: str) -> bool:
    normalized_account = normalize_text(sales_account)
    applicable = [
        item
        for item in ACCOUNT_PATTERNS
        if item.audit_type == audit_type and normalize_text(item.sales_account) == normalized_account
    ]
    if not applicable:
        return True

    return any(
        _matches_single_pattern(product, pattern)
        for item in applicable
        for pattern in item.patterns
    )
