from __future__ import annotations

import uuid
from datetime import datetime
from enum import StrEnum

from sqlalchemy import CheckConstraint, DateTime, Enum, ForeignKey, String, Uuid
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.db.mixins import TimestampMixin, UUIDPrimaryKeyMixin


class BaselineEntryMethod(StrEnum):
    user_entered = "user_entered"
    onboarding = "onboarding"


class HealthBaseline(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "health_baselines"

    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
    )
    height_cm: Mapped[float | None] = mapped_column(nullable=True)
    weight_kg: Mapped[float | None] = mapped_column(nullable=True)
    condition_heart: Mapped[bool] = mapped_column(default=False, nullable=False)
    condition_sleep: Mapped[bool] = mapped_column(default=False, nullable=False)
    condition_diabetes: Mapped[bool] = mapped_column(default=False, nullable=False)
    condition_other: Mapped[str | None] = mapped_column(String(255), nullable=True)
    entry_method: Mapped[BaselineEntryMethod] = mapped_column(
        Enum(
            BaselineEntryMethod,
            name="baseline_entry_method",
            native_enum=False,
            create_constraint=True,
        ),
        nullable=False,
    )
    recorded_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    schema_version: Mapped[str] = mapped_column(String(32), nullable=False, default="v1.0")

    __table_args__ = (
        CheckConstraint(
            "height_cm IS NULL OR (height_cm > 0 AND height_cm < 500)",
            name="ck_baseline_height_cm_plausible",
        ),
        CheckConstraint(
            "weight_kg IS NULL OR (weight_kg > 0 AND weight_kg < 1000)",
            name="ck_baseline_weight_kg_plausible",
        ),
    )
