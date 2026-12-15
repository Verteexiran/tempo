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


class RecommendationStatus(StrEnum):
    active = "active"
    done = "done"
    deferred = "deferred"
    dismissed = "dismissed"


class RecommendationType(StrEnum):
    daily = "daily"
    weekly = "weekly"
    milestone = "milestone"
    alert = "alert"


class Recommendation(TimestampMixin, UUIDPrimaryKeyMixin, Base):
    __tablename__ = "recommendations"

    id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    type: Mapped[RecommendationType] = mapped_column(
        Enum(
            RecommendationType,
            name="recommendation_type",
            native_enum=False,
            create_constraint=True,
        ),
        nullable=False,
    )
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    reason: Mapped[str | None] = mapped_column(String(510), nullable=True)
    status: Mapped[RecommendationStatus] = mapped_column(
        Enum(
            RecommendationStatus,
            name="recommendation_status",
            native_enum=False,
            create_constraint=True,
        ),
        default=RecommendationStatus.active,
        nullable=False,
    )
    remind_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    __table_args__ = (
        Index("ix_recommendations_user_status", "user_id", "status"),
        Index("ix_recommendations_user_type", "user_id", "type"),
        CheckConstraint(
            "status IN ('active', 'done', 'deferred', 'dismissed')",
            name="ck_recommendation_status",
        ),
        CheckConstraint(
            "type IN ('daily', 'weekly', 'milestone', 'alert')",
            name="ck_recommendation_type",
        ),
    )