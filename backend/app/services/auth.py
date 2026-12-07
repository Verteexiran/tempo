from __future__ import annotations

import uuid
from typing import Literal

from sqlalchemy import select

from app.core.clock import utc_now
from app.core.config import Settings, get_settings
from app.core.crypto import encrypt_text, hmac_sha256_hex
from app.core.errors import RateLimitedError, UnauthorizedError
from app.core.phone import normalize_iran_mobile
from app.db.session import async_session_factory
from app.models.audit import AuditEvent, AuditOutcome
from app.models.user import AuthSession, OnboardingState, User, UserStatus
from app.providers.sms import get_sms_provider
from app.schemas.auth import DeviceInfo
from app.services.otp_service import OtpService
from app.services.token_service import TokenService


class AuthService:
    """Authentication workflows coordinating OTP, users, and token sessions."""

    def __init__(
        self,
        settings: Settings | None = None,
        otp_service: OtpService | None = None,
        token_service: TokenService | None = None,
    ) -> None:
        self._settings = settings or get_settings()
        self._otp = otp_service or OtpService(self._settings, get_sms_provider(self._settings))
        self._tokens = token_service or TokenService(self._settings)

    def _normalize_phone(self, phone: str) -> str:
        normalized = normalize_iran_mobile(phone)
        if normalized is None:
            raise UnauthorizedError("Invalid phone number", code="auth.phone_invalid")
        return normalized

    def _phone_hash(self, phone: str) -> str:
        return hmac_sha256_hex(phone, self._settings.PHONE_HASH_PEPPER)

    async def request_otp(
        self,
        phone: str,
        client_ip: str,
        intent: Literal["signup", "login"],
        idempotency_key: str | None = None,
    ) -> dict[str, int]:
        del intent, idempotency_key
        outcome = await self._otp.request_otp(self._normalize_phone(phone), client_ip)
        phone_hash = self._phone_hash(self._normalize_phone(phone))
        async with async_session_factory() as session, session.begin():
            result = await session.execute(select(User).where(User.phone_hash == phone_hash))
            user = result.scalar_one_or_none()
            session.add(
                AuditEvent(
                    actor_user_id=user.id if user else None,
                    action="auth.otp_requested",
                    entity_type="user",
                    entity_id=user.id if user else None,
                    outcome=AuditOutcome.success,
                    request_id=str(uuid.uuid4()),
                    event_metadata={},
                )
            )
        return {
            "cooldown_seconds": outcome.cooldown_seconds,
            "expires_in_seconds": outcome.expires_in_seconds,
        }

    async def verify_otp(self, phone: str, code: str, device: DeviceInfo) -> dict[str, object]:
        normalized_phone = self._normalize_phone(phone)
        phone_hash = self._phone_hash(normalized_phone)
        try:
            await self._otp.verify_otp(normalized_phone, code)
        except (UnauthorizedError, RateLimitedError):
            async with async_session_factory() as session, session.begin():
                result = await session.execute(select(User).where(User.phone_hash == phone_hash))
                user = result.scalar_one_or_none()
                session.add(
                    AuditEvent(
                        actor_user_id=user.id if user else None,
                        action="auth.otp_failed",
                        entity_type="user",
                        entity_id=user.id if user else None,
                        outcome=AuditOutcome.failure,
                        request_id=str(uuid.uuid4()),
                        event_metadata={},
                    )
                )
            raise

        async with async_session_factory() as session, session.begin():
            result = await session.execute(select(User).where(User.phone_hash == phone_hash))
            user = result.scalar_one_or_none()
            is_new_user = user is None
            if user is None:
                user = User(
                    phone_hash=phone_hash,
                    phone_encrypted=encrypt_text(normalized_phone, self._settings),
                    status=UserStatus.pending_onboarding,
                    onboarding_state=OnboardingState.not_started,
                )
                session.add(user)
                await session.flush()
            elif user.status == UserStatus.locked:
                raise RateLimitedError(retry_after_seconds=300, detail="Account unavailable")
            elif user.status in (UserStatus.deleted, UserStatus.deletion_requested):
                raise UnauthorizedError("Account unavailable")
            user.last_login_at = utc_now()
            await session.flush()
            user_id = user.id

        tokens = await self._tokens.issue_session(user, device)
        return {
            **tokens,
            "user": {
                "id": str(user_id),
                "onboarding_state": user.onboarding_state.value,
                "is_new_user": is_new_user,
            },
        }

    async def refresh_token(self, refresh_token: str, device_id: str) -> dict[str, str | int]:
        return await self._tokens.refresh(refresh_token, device_id)

    async def logout(self, sid: uuid.UUID, user_id: uuid.UUID) -> None:
        async with async_session_factory() as session:
            result = await session.execute(
                select(AuthSession).where(
                    AuthSession.sid == sid,
                    AuthSession.user_id == user_id,
                )
            )
            auth_session = result.scalar_one_or_none()
        if auth_session is None:
            raise UnauthorizedError("Session unavailable")
        await self._tokens.revoke_session(sid)
        async with async_session_factory() as session, session.begin():
            session.add(
                AuditEvent(
                    actor_user_id=user_id,
                    action="auth.logout",
                    entity_type="auth_session",
                    entity_id=auth_session.id,
                    outcome=AuditOutcome.success,
                    request_id=str(uuid.uuid4()),
                    event_metadata={},
                )
            )

    async def logout_all(self, user_id: uuid.UUID) -> None:
        await self._tokens.revoke_all(user_id)

    async def list_sessions(self, user_id: uuid.UUID) -> list[AuthSession]:
        async with async_session_factory() as session:
            result = await session.execute(
                select(AuthSession)
                .where(
                    AuthSession.user_id == user_id,
                    AuthSession.revoked_at.is_(None),
                    AuthSession.expires_at > utc_now(),
                )
                .order_by(AuthSession.last_used_at.desc())
            )
            return list(result.scalars().all())

    async def revoke_session(self, session_id: uuid.UUID, user_id: uuid.UUID) -> bool:
        async with async_session_factory() as session:
            result = await session.execute(
                select(AuthSession).where(
                    AuthSession.id == session_id,
                    AuthSession.user_id == user_id,
                )
            )
            auth_session = result.scalar_one_or_none()
        if auth_session is None:
            return False
        await self._tokens.revoke_session(auth_session.sid, "revoked_by_user")
        return True
