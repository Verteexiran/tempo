from __future__ import annotations

from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import Field, field_validator

from app.core.phone import normalize_iran_mobile
from app.schemas.base import TempoBaseModel


class DeviceInfo(TempoBaseModel):
    device_id: str = Field(min_length=1, max_length=64)
    device_name: str = Field(min_length=1, max_length=128)
    platform: Literal["android", "ios"]


class OTRequest(TempoBaseModel):
    phone: str
    intent: Literal["signup", "login"]

    @field_validator("phone")
    @classmethod
    def validate_phone_format(cls, value: str) -> str:
        normalized = normalize_iran_mobile(value)
        if normalized is None:
            raise ValueError("Invalid phone number")
        return normalized


class OTResponse(TempoBaseModel):
    cooldown_seconds: int = Field(ge=0)
    expires_in_seconds: int = Field(gt=0)


class OTVerify(TempoBaseModel):
    phone: str
    code: str = Field(pattern=r"^[0-9]{6}$")
    device: DeviceInfo

    @field_validator("phone")
    @classmethod
    def validate_phone_format(cls, value: str) -> str:
        normalized = normalize_iran_mobile(value)
        if normalized is None:
            raise ValueError("Invalid phone number")
        return normalized


class AuthenticatedUserResponse(TempoBaseModel):
    id: UUID
    onboarding_state: str
    is_new_user: bool


class OTVerifyResponse(TempoBaseModel):
    access_token: str
    refresh_token: str
    expires_in: int
    user: AuthenticatedUserResponse


class TokenRefresh(TempoBaseModel):
    refresh_token: str
    device_id: str = Field(min_length=1, max_length=64)


class TokenRefreshResponse(TempoBaseModel):
    access_token: str
    refresh_token: str
    expires_in: int


class SessionInfo(TempoBaseModel):
    id: UUID
    device_id: str
    device_name: str
    platform: Literal["android", "ios"]
    created_at: datetime
    last_used_at: datetime | None
    expires_at: datetime
    revoked_at: datetime | None


class LogoutResponse(TempoBaseModel):
    detail: str


class SessionsListResponse(TempoBaseModel):
    sessions: list[SessionInfo]
    active_count: int
