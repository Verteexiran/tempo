from __future__ import annotations

import uuid
from datetime import datetime

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    Float,
    ForeignKey,
    Index,
    Integer,
    String,
    UniqueConstraint,
    Uuid,
    desc,
    func,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class Measurement(Base):
    __tablename__ = "measurements"

    id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    metric_type: Mapped[str] = mapped_column(String(32), nullable=False)
    value_num: Mapped[float] = mapped_column(Float, nullable=False)
    value_secondary: Mapped[float | None] = mapped_column(Float, nullable=True)
    unit: Mapped[str] = mapped_column(String(32), nullable=False)
    observed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    received_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    tz_offset_minutes: Mapped[int] = mapped_column(Integer, nullable=False)
    source_type: Mapped[str] = mapped_column(String(32), nullable=False)
    source_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    device_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    entry_method: Mapped[str] = mapped_column(String(32), nullable=False)
    quality: Mapped[str] = mapped_column(String(16), nullable=False)
    provenance: Mapped[dict[str, object]] = mapped_column(JSONB, nullable=False, default=dict)
    schema_version: Mapped[str] = mapped_column(String(32), nullable=False, default="v1.0")
    dedupe_key: Mapped[str] = mapped_column(String(64), nullable=False)
    corrects_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("measurements.id", ondelete="RESTRICT"), nullable=True
    )
    is_preferred: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    __table_args__ = (
        UniqueConstraint("user_id", "dedupe_key", name="uq_measurements_user_dedupe_key"),
        CheckConstraint(
            "metric_type IN ('heart_rate', 'steps', 'sleep_duration', 'blood_pressure', "
            "'blood_glucose', 'spo2', 'weight', 'activity_minutes')",
            name="measurement_metric_type",
        ),
        CheckConstraint(
            "source_type IN ('device', 'health_platform', 'phone_sensor', 'import', 'manual')",
            name="measurement_source_type",
        ),
        CheckConstraint(
            "entry_method IN ('device_auto', 'platform_sync', 'manual', 'imported')",
            name="measurement_entry_method",
        ),
        CheckConstraint(
            "quality IN ('unknown', 'valid', 'estimated', 'invalid')",
            name="measurement_quality",
        ),
        Index(
            "ix_measurements_user_metric_observed",
            "user_id",
            "metric_type",
            desc("observed_at"),
        ),
    )
