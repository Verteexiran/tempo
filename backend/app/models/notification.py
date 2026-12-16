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
    String,
    Uuid,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.db.mixins import TimestampMixin, UUIDPrimaryKeyMixin


class NotificationCategory(StrEnum):
    daily_brief = "daily_brief"
    device = "device"
    health = "health"
    reminder = "reminder"
    system = "system"


class NotificationType(StrEnum):
    info = "info"
    warning = "warning"
    success = "success"


class Notification(TimestampMixin, UUIDPrimaryKeyMixin, Base):
    __tablename__ = "notifications"

    id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    category: Mapped[NotificationCategory] = mapped_column(
        Enum(
            NotificationCategory,
            name="notification_category",
            native_enum=False,
            create_constraint=True,
        ),
        nullable=False,
    )
    type: Mapped[NotificationType] = mapped_column(
        Enum(
            NotificationType,
            name="notification_type",
            native_enum=False,
            create_constraint=True,
        ),
        nullable=False,
    )
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    preview: Mapped[str | None] = mapped_column(String(510), nullable=True)
    notification_id: Mapped[str] = mapped_column(String(64), nullable=False, unique=True)
    is_read: Mapped[bool] = mapped_column(default=False, nullable=False)
    opened_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    acknowledged_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    resolved_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    source_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    received_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    __table_args__ = (
        Index("ix_notifications_user_category", "user_id", "category"),
        Index("ix_notifications_user_read", "user_id", "is_read"),
        Index("ix_notifications_user_opened", "user_id", "opened_at"),
        CheckConstraint(
            "category IN ('daily_brief', 'device', 'health', 'reminder', 'system')",
            name="ck_notification_category",
        ),
        CheckConstraint(
            "type IN ('info', 'warning', 'success')",
            name="ck_notification_type",
        ),
    )
