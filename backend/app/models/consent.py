from __future__ import annotations

import uuid
from datetime import datetime
from enum import StrEnum
from typing import Any

from sqlalchemy import CheckConstraint, DateTime, Enum, ForeignKey, Index, String, Uuid, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.db.mixins import TimestampMixin, UUIDPrimaryKeyMixin


class ConsentType(StrEnum):
    account_terms = "account_terms"
    health_data = "health_data"
    device_data = "device_data"
    ai_processing = "ai_processing"
    notifications = "notifications"
    family_sharing = "family_sharing"


class ConsentDocument(TimestampMixin, UUIDPrimaryKeyMixin, Base):
    __tablename__ = "consent_documents"

    type: Mapped[ConsentType] = mapped_column(
        Enum(
            ConsentType,
            name="consent_type",
            values_callable=lambda self: [m.value for m in ConsentType],
            native_enum=False,
            create_constraint=True,
        ),
        nullable=False,
    )
    version: Mapped[int] = mapped_column(nullable=False)
    locale: Mapped[str] = mapped_column(String(10), nullable=False, default="fa")
    content_hash: Mapped[str] = mapped_column(String(64), nullable=False)
    effective_from: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    is_placeholder: Mapped[bool] = mapped_column(default=False, nullable=False)

    __table_args__ = (
        CheckConstraint("is_placeholder IN (TRUE, FALSE)", name="ck_consent_doc_is_placeholder"),
    )


class ConsentRecord(TimestampMixin, UUIDPrimaryKeyMixin, Base):
    __tablename__ = "consent_records"

    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    consent_type: Mapped[ConsentType] = mapped_column(
        Enum(
            ConsentType,
            name="consent_type",
            values_callable=lambda self: [m.value for m in ConsentType],
            native_enum=False,
            create_constraint=True,
        ),
        nullable=False,
    )
    document_version: Mapped[int] = mapped_column(nullable=False)
    decision: Mapped[str] = mapped_column(
        Enum(
            "granted",
            "revoked",
            name="consent_decision",
            values_callable=lambda self: ["granted", "revoked"],
            native_enum=False,
        ),
        nullable=False,
    )
    purpose: Mapped[str] = mapped_column(String(255), nullable=False)
    scope: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False, default=dict)
    source_screen_id: Mapped[str] = mapped_column(String(32), nullable=False)
    recorded_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    ip_hash: Mapped[str] = mapped_column(String(64), nullable=False, default="")

    __table_args__ = (
        CheckConstraint(
            "decision IN ('granted', 'revoked')",
            name="ck_consent_decision",
        ),
        Index("ix_consent_records_user_type", "user_id", "consent_type"),
    )


class ConsentEvent(TimestampMixin, UUIDPrimaryKeyMixin, Base):
    __tablename__ = "consent_events"

    consent_type: Mapped[ConsentType] = mapped_column(
        Enum(
            ConsentType,
            name="consent_event_type",
            values_callable=lambda self: [m.value for m in ConsentType],
            native_enum=False,
            create_constraint=True,
        ),
        nullable=False,
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    previous_decision: Mapped[str] = mapped_column(
        Enum("granted", "revoked", name="previous_decision"), nullable=False
    )
    new_decision: Mapped[str] = mapped_column(
        Enum("granted", "revoked", name="new_decision"), nullable=False
    )
    reason: Mapped[str | None] = mapped_column(String(255), nullable=True)
    event_data: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False, default=dict)

    __table_args__ = (Index("ix_consent_events_user_type", "user_id", "consent_type"),)
