from __future__ import annotations

import uuid
from datetime import datetime
from enum import StrEnum

from sqlalchemy import (
    DateTime,
    Enum,
    ForeignKey,
    Index,
    String,
    UniqueConstraint,
    Uuid,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.db.mixins import SoftDeleteMixin, TimestampMixin, UUIDPrimaryKeyMixin


class UserStatus(StrEnum):
    pending_onboarding = "pending_onboarding"
    active = "active"
    locked = "locked"
    deletion_requested = "deletion_requested"
    deleted = "deleted"


class OnboardingState(StrEnum):
    not_started = "not_started"
    consents = "consents"
    profile = "profile"
    baseline = "baseline"
    permissions = "permissions"
    devices = "devices"
    readiness = "readiness"
    completed = "completed"


def _enum_values(enum_type: type[StrEnum]) -> list[str]:
    return [member.value for member in enum_type]


class User(UUIDPrimaryKeyMixin, TimestampMixin, SoftDeleteMixin, Base):
    __tablename__ = "users"

    phone_hash: Mapped[str] = mapped_column(String(64), nullable=False)
    phone_encrypted: Mapped[str] = mapped_column(String(512), nullable=False)
    status: Mapped[UserStatus] = mapped_column(
        Enum(
            UserStatus,
            name="user_status",
            values_callable=_enum_values,
            native_enum=False,
            create_constraint=True,
        ),
        default=UserStatus.pending_onboarding,
        nullable=False,
    )
    onboarding_state: Mapped[OnboardingState] = mapped_column(
        Enum(
            OnboardingState,
            name="onboarding_state",
            values_callable=_enum_values,
            native_enum=False,
            create_constraint=True,
        ),
        default=OnboardingState.not_started,
        nullable=False,
    )
    last_login_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    __table_args__ = (UniqueConstraint("phone_hash", name="uq_users_phone_hash"),)


class AuthSession(UUIDPrimaryKeyMixin, Base):
    __tablename__ = "auth_sessions"

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    device_id: Mapped[str] = mapped_column(String(64), nullable=False)
    device_name: Mapped[str] = mapped_column(String(128), nullable=False)
    platform: Mapped[str] = mapped_column(String(16), nullable=False, default="android")
    refresh_token_hash: Mapped[str] = mapped_column(String(64), nullable=False)
    token_family_id: Mapped[uuid.UUID] = mapped_column(nullable=False)
    sid: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), nullable=False, unique=True, default=uuid.uuid4
    )
    last_used_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    revoked_reason: Mapped[str | None] = mapped_column(String(64), nullable=True)

    __table_args__ = (
        UniqueConstraint("refresh_token_hash", name="uq_auth_sessions_refresh_token_hash"),
        Index("ix_auth_sessions_user_id", "user_id"),
        Index("ix_auth_sessions_token_family_id", "token_family_id"),
        Index("ix_auth_sessions_expires_at", "expires_at"),
    )
