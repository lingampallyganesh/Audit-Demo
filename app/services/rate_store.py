from __future__ import annotations

import json
from pathlib import Path

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.rate_master import RateMaster
from app.schemas.rate import RateMasterUpdateItem
from app.services.account_mapping import normalize_text
from app.services.audit_catalog import AUDIT_CATALOG


SEED_PATH = Path(__file__).resolve().parents[1] / "data" / "rate_master_seed.json"


def _display(value: float | None, open_ended_upper: bool = False) -> str:
    if value is None and open_ended_upper:
        return ""
    if value is None:
        return ""
    if open_ended_upper:
        return f"{value:g}+"
    return f"{value:g}"


def bootstrap_rate_master(session: Session) -> None:
    existing = session.scalar(select(func.count(RateMaster.id)))
    if existing and existing > 0:
        return

    records = json.loads(SEED_PATH.read_text(encoding="utf-8"))
    for record in records:
        session.add(RateMaster(**record))

    session.add(
        RateMaster(
            audit_type="customerProducts",
            category="CUSTOMER PRODUCTS",
            product="CUSTOMER PRODUCT",
            base_min_display="",
            base_max_display="",
            allowed_min_display="",
            allowed_max_display="",
            base_min_value=None,
            base_max_value=None,
            allowed_min_value=None,
            allowed_max_value=None,
            open_ended_upper=False,
            rule="configure customer-specific band",
        )
    )
    session.commit()


def list_audits(session: Session) -> list[dict[str, str | int]]:
    counts = dict(
        session.execute(
            select(RateMaster.audit_type, func.count(RateMaster.id)).group_by(RateMaster.audit_type)
        ).all()
    )

    audits: list[dict[str, str | int]] = []
    for key, meta in AUDIT_CATALOG.items():
        audits.append(
            {
                "key": key,
                "title": meta["title"],
                "description": meta["description"],
                "product_count": int(counts.get(key, 0)),
            }
        )
    return audits


def get_rates_by_audit(session: Session, audit_type: str) -> list[RateMaster]:
    return list(
        session.scalars(
            select(RateMaster)
            .where(RateMaster.audit_type == audit_type)
            .order_by(RateMaster.category, RateMaster.product, RateMaster.base_min_value)
        )
    )


def get_rate_lookup(session: Session, audit_type: str) -> dict[str, RateMaster]:
    rows = get_rates_by_audit(session, audit_type)
    lookup: dict[str, RateMaster] = {}

    for row in rows:
        normalized_product = normalize_text(row.product)
        lookup[normalized_product] = row

        if row.category == "GEMSTONE" and row.base_min_display:
            lookup[normalize_text(f"{row.product} {row.base_min_display}")] = row

        if normalized_product.startswith("0 1 "):
            lookup[normalized_product[4:]] = row

    return lookup


def upsert_rates(
    session: Session,
    audit_type: str,
    items: list[RateMasterUpdateItem],
) -> list[RateMaster]:
    existing = get_rate_lookup(session, audit_type)

    for item in items:
        product_key = normalize_text(item.product)
        target = existing.get(product_key)
        min_display = _display(item.base_min_value)
        max_display = _display(item.base_max_value)
        allowed_min_display = _display(item.allowed_min_value)
        allowed_max_display = _display(item.allowed_max_value, item.open_ended_upper)

        if target is None:
            target = RateMaster(
                audit_type=audit_type,
                category=item.category,
                product=item.product.strip(),
                base_min_display=min_display,
                base_max_display=max_display,
                allowed_min_display=allowed_min_display,
                allowed_max_display=allowed_max_display,
                base_min_value=item.base_min_value,
                base_max_value=item.base_max_value,
                allowed_min_value=item.allowed_min_value,
                allowed_max_value=item.allowed_max_value,
                open_ended_upper=item.open_ended_upper,
                rule=item.rule,
            )
            session.add(target)
            existing[product_key] = target
            continue

        target.category = item.category
        target.base_min_display = min_display
        target.base_max_display = max_display
        target.allowed_min_display = allowed_min_display
        target.allowed_max_display = allowed_max_display
        target.base_min_value = item.base_min_value
        target.base_max_value = item.base_max_value
        target.allowed_min_value = item.allowed_min_value
        target.allowed_max_value = item.allowed_max_value
        target.open_ended_upper = item.open_ended_upper
        target.rule = item.rule

    session.commit()
    return get_rates_by_audit(session, audit_type)
