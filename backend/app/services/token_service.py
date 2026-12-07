from __future__ import annotations

import base64
import secrets
import uuid
from datetime import timedelta
from typing import Any

import jwt
from sqlalchemy import select, update

from app.core.clock import utc_now
from app.core.config import Settings, get_settings
from app.core.crypto import sha256_hex
from app.core.errors import UnauthorizedError
from app.core.redis import get_redis
from app.db.session import async_session_factory
from app.models.audit import AuditEvent, AuditOutcome
from app.models.user import AuthSession, User

_ACCESS_CLAIMS = ("sub", "sid", "jti", "iat", "exp", "typ")


def _get_jwt_secret(settings: Settings) -> bytes:
    return settings.JWT_SECRET.get_secret_value().encode("utf-8")


def _jwt_encode_access(
    user_id: uuid.UUID | str, sid: uuid.UUID | str, jti: uuid.UUID | str, settings: Settings
) -> str:
    now = utc_now()
    payload = {
        "sub": str(user_id),
        "sid": str(sid),
        "jti": str(jti),
        "iat": now,
        "exp": now + timedelta(seconds=settings.ACCESS_TOKEN_TTL_SECONDS),
        "typ": "access",
    }
    return jwt.encode(payload, _get_jwt_secret(settings), algorithm=settings.JWT_ALGORITHM)


def _jwt_encode_refresh() -> str:
    return base64.urlsafe_b64encode(secrets.token_bytes(32)).rstrip(b"=").decode("ascii")


def _refresh_token_hash(refresh_token: str) -> str:
    return sha256_hex(refresh_token)


def _jwt_decode_access(token: str, settings: Settings) -> dict[str, Any]:
    return jwt.decode(
        token,
        _get_jwt_secret(settings),
        algorithms=[settings.JWT_ALGORITHM],
        leeway=10,
        options={"require": list(_ACCESS_CLAIMS), "verify_aud": False},
    )


class TokenService:
    """Issue and verify access JWTs and one-time opaque refresh tokens."""

    def __init__(self, settings: Settings | None = None) -> None:
        self._settings = settings or get_settings()

    def _tokens(
        self, user_id: uuid.UUID, sid: uuid.UUID, refresh_token: str
    ) -> dict[str, str | int]:
        return {
            "access_token": _jwt_encode_access(user_id, sid, uuid.uuid4(), self._settings),
            "refresh_token": refresh_token,
            "expires_in": self._settings.ACCESS_TOKEN_TTL_SECONDS,
        }

    async def issue_session(self, user: User, device: Any) -> dict[str, str | int]:
        refresh_token = _jwt_encode_refresh()
        sid = uuid.uuid4()
        family_id = uuid.uuid4()
        now = utc_now()
        async with async_session_factory() as db, db.begin():
            auth_session = AuthSession(
                user_id=user.id,
                device_id=device.device_id,
                device_name=device.device_name,
                platform=device.platform,
                refresh_token_hash=_refresh_token_hash(refresh_token),
                token_family_id=family_id,
                sid=sid,
                last_used_at=now,
                expires_at=now + timedelta(seconds=self._settings.REFRESH_TOKEN_TTL_SECONDS),
            )
            db.add(auth_session)
            db.add(
                AuditEvent(
                    actor_user_id=user.id,
                    action="auth.session_created",
                    entity_type="auth_session",
                    entity_id=auth_session.id,
                    outcome=AuditOutcome.success,
                    request_id=str(uuid.uuid4()),
                    event_metadata={},
                )
            )
        return self._tokens(user.id, sid, refresh_token)

    async def refresh(self, refresh_token: str, device_id: str) -> dict[str, str | int]:
        token_hash = _refresh_token_hash(refresh_token)
        reuse_detected = False
        token_result: dict[str, str | int] | None = None
        sid_to_revoke: uuid.UUID | None = None

        async with async_session_factory() as db, db.begin():
            result = await db.execute(
                select(AuthSession)
                .where(AuthSession.refresh_token_hash == token_hash)
                .with_for_update()
            )
            auth_session = result.scalar_one_or_none()
            if auth_session is None:
                raise UnauthorizedError("Invalid refresh token")

            if auth_session.revoked_at is not None:
                if auth_session.revoked_reason == "refresh_rotation":
                    reuse_detected = True
                    await db.execute(
                        update(AuthSession)
                        .where(
                            AuthSession.token_family_id == auth_session.token_family_id,
                            AuthSession.revoked_at.is_(None),
                        )
                        .values(revoked_at=utc_now(), revoked_reason="refresh_reuse")
                    )
                    db.add(
                        AuditEvent(
                            actor_user_id=auth_session.user_id,
                            action="auth.refresh_reuse_detected",
                            entity_type="auth_session",
                            entity_id=auth_session.id,
                            outcome=AuditOutcome.failure,
                            request_id=str(uuid.uuid4()),
                            event_metadata={},
                        )
                    )
                else:
                    raise UnauthorizedError("Invalid refresh token")
            elif auth_session.device_id != device_id:
                raise UnauthorizedError("Refresh token device mismatch")
            elif auth_session.expires_at <= utc_now():
                raise UnauthorizedError("Refresh token expired")
            else:
                new_refresh_token = _jwt_encode_refresh()
                now = utc_now()
                auth_session.revoked_at = now
                auth_session.revoked_reason = "refresh_rotation"
                auth_session.last_used_at = now
                sid_to_revoke = auth_session.sid
                next_sid = uuid.uuid4()
                db.add(
                    AuthSession(
                        user_id=auth_session.user_id,
                        device_id=auth_session.device_id,
                        device_name=auth_session.device_name,
                        platform=auth_session.platform,
                        refresh_token_hash=_refresh_token_hash(new_refresh_token),
                        token_family_id=auth_session.token_family_id,
                        sid=next_sid,
                        last_used_at=now,
                        expires_at=now
                        + timedelta(seconds=self._settings.REFRESH_TOKEN_TTL_SECONDS),
                    )
                )
                token_result = self._tokens(auth_session.user_id, next_sid, new_refresh_token)

        if reuse_detected:
            await self._cache_family_revocations(auth_session.token_family_id)
            raise UnauthorizedError(
                "Refresh token reuse detected", code="auth.refresh_reuse_detected"
            )
        if sid_to_revoke is not None:
            await self._cache_revoked_sid(sid_to_revoke)
        if token_result is None:
            raise UnauthorizedError("Invalid refresh token")
        return token_result

    async def verify_access(self, token: str) -> dict[str, Any]:
        try:
            payload = _jwt_decode_access(token, self._settings)
            user_id = uuid.UUID(payload["sub"])
            sid = uuid.UUID(payload["sid"])
            uuid.UUID(payload["jti"])
        except (jwt.InvalidTokenError, KeyError, TypeError, ValueError) as exc:
            raise UnauthorizedError("Invalid access token") from exc
        if payload["typ"] != "access":
            raise UnauthorizedError("Invalid access token")

        try:
            redis_sid = await get_redis().get(f"revoked_sid:{sid}")
        except Exception:
            redis_sid = None
        if redis_sid is not None:
            raise UnauthorizedError("Session revoked")

        async with async_session_factory() as db:
            result = await db.execute(select(AuthSession).where(AuthSession.sid == sid))
            auth_session = result.scalar_one_or_none()
        if (
            auth_session is None
            or auth_session.user_id != user_id
            or auth_session.revoked_at is not None
            or auth_session.expires_at <= utc_now()
        ):
            raise UnauthorizedError("Session revoked or expired")
        return payload

    async def revoke_session(self, sid: uuid.UUID, reason: str = "session_revocation") -> None:
        async with async_session_factory() as db, db.begin():
            result = await db.execute(select(AuthSession).where(AuthSession.sid == sid))
            auth_session = result.scalar_one_or_none()
            if auth_session is not None and auth_session.revoked_at is None:
                auth_session.revoked_at = utc_now()
                auth_session.revoked_reason = reason
        await self._cache_revoked_sid(sid)

    async def revoke_all(self, user_id: uuid.UUID) -> None:
        async with async_session_factory() as db, db.begin():
            result = await db.execute(
                select(AuthSession.sid).where(
                    AuthSession.user_id == user_id,
                    AuthSession.revoked_at.is_(None),
                )
            )
            sids = list(result.scalars().all())
            await db.execute(
                update(AuthSession)
                .where(AuthSession.user_id == user_id, AuthSession.revoked_at.is_(None))
                .values(revoked_at=utc_now(), revoked_reason="user_revocation")
            )
        for sid in sids:
            await self._cache_revoked_sid(sid)

    async def revoke_all_for_user(self, user_id: uuid.UUID) -> None:
        """Compatibility name for revoking every active session owned by a user."""
        await self.revoke_all(user_id)

    async def _cache_revoked_sid(self, sid: uuid.UUID) -> None:
        try:
            await get_redis().setex(
                f"revoked_sid:{sid}", self._settings.ACCESS_TOKEN_TTL_SECONDS, "1"
            )
        except Exception:
            # The database remains authoritative when Redis is unavailable.
            return

    async def _cache_family_revocations(self, family_id: uuid.UUID) -> None:
        async with async_session_factory() as db:
            result = await db.execute(
                select(AuthSession.sid).where(AuthSession.token_family_id == family_id)
            )
            sids = list(result.scalars().all())
        for sid in sids:
            await self._cache_revoked_sid(sid)
