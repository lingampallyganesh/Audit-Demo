from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_session
from app.schemas.rate import RateMasterItem, RateMasterUpdateItem
from app.services.audit_catalog import AUDIT_CATALOG
from app.services.rate_store import get_rates_by_audit, upsert_rates


router = APIRouter(prefix="/rates", tags=["rates"])


@router.get("/{audit_type}", response_model=list[RateMasterItem])
def get_rates(audit_type: str, session: Session = Depends(get_session)) -> list[RateMasterItem]:
    if audit_type not in AUDIT_CATALOG:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Unknown audit type.")
    return [RateMasterItem.model_validate(item) for item in get_rates_by_audit(session, audit_type)]


@router.put("/{audit_type}", response_model=list[RateMasterItem])
def save_rates(
    audit_type: str,
    items: list[RateMasterUpdateItem],
    session: Session = Depends(get_session),
) -> list[RateMasterItem]:
    if audit_type not in AUDIT_CATALOG:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Unknown audit type.")
    saved = upsert_rates(session, audit_type, items)
    return [RateMasterItem.model_validate(item) for item in saved]
