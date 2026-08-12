from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_session
from app.schemas.audit import AuditDefinition
from app.services.rate_store import list_audits


router = APIRouter(prefix="/audits", tags=["audits"])


@router.get("", response_model=list[AuditDefinition])
def get_audits(session: Session = Depends(get_session)) -> list[AuditDefinition]:
    return [AuditDefinition(**item) for item in list_audits(session)]
