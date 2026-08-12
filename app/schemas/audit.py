from __future__ import annotations

from pydantic import BaseModel


class AuditDefinition(BaseModel):
    key: str
    title: str
    description: str
    product_count: int
