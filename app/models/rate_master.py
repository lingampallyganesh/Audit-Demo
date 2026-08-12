from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, Float, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class RateMaster(Base):
    __tablename__ = "rate_masters"

    id: Mapped[int] = mapped_column(primary_key=True)
    audit_type: Mapped[str] = mapped_column(String(64), index=True)
    category: Mapped[str] = mapped_column(String(64), index=True)
    product: Mapped[str] = mapped_column(String(255), index=True)
    base_min_display: Mapped[str] = mapped_column(String(64))
    base_max_display: Mapped[str] = mapped_column(String(64))
    allowed_min_display: Mapped[str] = mapped_column(String(64))
    allowed_max_display: Mapped[str] = mapped_column(String(64))
    base_min_value: Mapped[float | None] = mapped_column(Float, nullable=True)
    base_max_value: Mapped[float | None] = mapped_column(Float, nullable=True)
    allowed_min_value: Mapped[float | None] = mapped_column(Float, nullable=True)
    allowed_max_value: Mapped[float | None] = mapped_column(Float, nullable=True)
    open_ended_upper: Mapped[bool] = mapped_column(Boolean, default=False)
    rule: Mapped[str] = mapped_column(Text)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=utcnow,
        onupdate=utcnow,
    )
