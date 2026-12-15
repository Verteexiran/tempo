from __future__ import annotations

import uuid
from datetime import datetime
from enum import StrEnum

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    Enum,
    ForeignKey,
    Index,
    Integer,
    String,
    Uuid,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.db.mixins import TimestampMixin, UUIDPrimaryKeyMixin


class QuickLogType(StrEnum):
    symptom = "symptom"
    measurement = "measurement"
    note = "note"


class QuickLogEntry(TimestampMixin, UUIDPrimaryKeyMixin, Base):
    __tablename__ = "quick_logs"

    id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    type: Mapped[QuickLogType] = mapped_column(
        Enum(
            QuickLogType,
            name="quick_log_type",
            native_enum=False,
            create_constraint=True,
        ),
        nullable=False,
    )
    value_text: Mapped[str | None] = mapped_column(String(255), nullable=True)
    note: Mapped[str | None] = mapped_column(String(1024), nullable=True)
    observed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False
    )
    tz_offset_minutes: Mapped[int] = mapped_column(Integer, nullable=False)
    source: Mapped[str] = mapped_column(
        Enum(
            "user_entered",
            "device",
            "import",
            name="quick_log_source",
            native_enum=False,
            create_constraint=True,
        ),
        nullable=False,
    )
    entered_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    received_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    dedupe_key: Mapped[str] = mapped_column(String(64), nullable=False, unique=True)

    __table_args__ = (
        Index("ix_quick_logs_user_type", "user_id", "type"),
        Index("ix_quick_logs_user_dedupe", "user_id", "dedupe_key"),
        CheckConstraint(
            "type IN ('symptom', 'measurement', 'note')",
            name="ck_quick_log_type",
        ),
        CheckConstraint(
            "dedupe_key IS NOT NULL AND dedupe_key != ''",
            name="ck_quick_log_dedupe_key",
        ),
    )