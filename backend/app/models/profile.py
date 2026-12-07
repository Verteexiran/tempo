from __future__ import annotations

import uuid
from datetime import datetime
from enum import StrEnum

from sqlalchemy import CheckConstraint, DateTime, Enum, ForeignKey, String, Uuid
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.db.mixins import TimestampMixin, UUIDPrimaryKeyMixin


class ProfileEntryMethod(StrEnum):
    user_entered = "user_entered"
    onboarding = "onboarding"


class ProfileSex(StrEnum):
    male = "male"
    female = "female"
    other = "other"
    prefer_not_to_say = "prefer_not_to_say"


class Profile(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "profiles"

    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
    )
    display_name: Mapped[str] = mapped_column(String(60), nullable=False)
    birth_date: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    sex: Mapped[ProfileSex | None] = mapped_column(
        Enum(ProfileSex, name="profile_sex", native_enum=False, create_constraint=True),
        nullable=True,
    )
    entry_method: Mapped[ProfileEntryMethod] = mapped_column(
        Enum(
            ProfileEntryMethod,
            name="profile_entry_method",
            native_enum=False,
            create_constraint=True,
        ),
        nullable=False,
    )

    __table_args__ = (
        CheckConstraint(
            "display_name != '' AND length(trim(display_name)) > 0",
            name="ck_profiles_display_name_nonblank",
        ),
    )
