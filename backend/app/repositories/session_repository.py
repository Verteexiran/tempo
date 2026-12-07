from __future__ import annotations

import uuid
from datetime import datetime

from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.clock import utc_now
from app.models.user import AuthSession


class SessionRepository:
    """Data-access operations for refresh-token sessions."""

    @staticmethod
    async def create(
        session: AsyncSession,
        *,
        user_id: uuid.UUID,
        device_id: str,
        device_name: str,
        platform: str,
        refresh_token_hash: str,
        token_family_id: uuid.UUID,
        expires_at: datetime,
    ) -> AuthSession:
        auth_session = AuthSession(
            id=uuid.uuid4(),
            user_id=user_id,
            device_id=device_id,
            device_name=device_name,
            platform=platform,
            refresh_token_hash=refresh_token_hash,
            token_family_id=token_family_id,
            last_used_at=utc_now(),
            expires_at=expires_at,
        )
        session.add(auth_session)
        await session.flush()
        return auth_session

    @staticmethod
    async def get_by_refresh_hash(
        session: AsyncSession, refresh_token_hash: str
    ) -> AuthSession | None:
        result = await session.execute(
            select(AuthSession).where(AuthSession.refresh_token_hash == refresh_token_hash)
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def revoke(
        session: AsyncSession,
        auth_session: AuthSession,
        reason: str = "manual_revocation",
    ) -> None:
        auth_session.revoked_at = utc_now()
        auth_session.revoked_reason = reason
        session.add(auth_session)
        await session.flush()

    @staticmethod
    async def revoke_family(
        session: AsyncSession, token_family_id: uuid.UUID, reason: str = "family_revocation"
    ) -> None:
        await session.execute(
            update(AuthSession)
            .where(
                AuthSession.token_family_id == token_family_id,
                AuthSession.revoked_at.is_(None),
            )
            .values(revoked_at=utc_now(), revoked_reason=reason)
        )

    @staticmethod
    async def revoke_all_for_user(
        session: AsyncSession, user_id: uuid.UUID, reason: str = "user_revocation"
    ) -> None:
        await session.execute(
            update(AuthSession)
            .where(AuthSession.user_id == user_id, AuthSession.revoked_at.is_(None))
            .values(revoked_at=utc_now(), revoked_reason=reason)
        )

    @staticmethod
    async def list_active(session: AsyncSession, user_id: uuid.UUID) -> list[AuthSession]:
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
