from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, Field


class RateMasterItem(BaseModel):
    id: int
    audit_type: str
    category: str
    product: str
    base_min_display: str
    base_max_display: str
    allowed_min_display: str
    allowed_max_display: str
    base_min_value: float | None = None
    base_max_value: float | None = None
    allowed_min_value: float | None = None
    allowed_max_value: float | None = None
    open_ended_upper: bool = False
    rule: str
    updated_at: datetime

    class Config:
        from_attributes = True


class RateMasterUpdateItem(BaseModel):
    product: str = Field(min_length=1, max_length=255)
    category: str = Field(default="CUSTOM")
    base_min_value: float | None = None
    base_max_value: float | None = None
    allowed_min_value: float | None = None
    allowed_max_value: float | None = None
    rule: str = "manual override"
    open_ended_upper: bool = False
