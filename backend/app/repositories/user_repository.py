from __future__ import annotations

import uuid

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings, get_settings
from app.core.crypto import encrypt_text, hmac_sha256_hex
from app.core.phone import normalize_iran_mobile
from app.models.user import OnboardingState, User, UserStatus


class UserRepository:
    """Data-access operations for users; phone processing never stores plaintext."""

    @staticmethod
    async def get_by_phone_hash(session: AsyncSession, phone_hash: str) -> User | None:
        result = await session.execute(select(User).where(User.phone_hash == phone_hash))
        return result.scalar_one_or_none()

    @staticmethod
    async def create(
        session: AsyncSession,
        *,
        phone_raw: str,
        status: UserStatus = UserStatus.pending_onboarding,
        onboarding_state: OnboardingState = OnboardingState.not_started,
        settings: Settings | None = None,
    ) -> User:
        configured = settings or get_settings()
        phone = normalize_iran_mobile(phone_raw)
        if phone is None:
            raise ValueError("Invalid Iranian mobile number")
        user = User(
            id=uuid.uuid4(),
            phone_hash=hmac_sha256_hex(phone, configured.PHONE_HASH_PEPPER),
            phone_encrypted=encrypt_text(phone, configured),
            status=status,
            onboarding_state=onboarding_state,
        )
        session.add(user)
        await session.flush()
        return user

    @staticmethod
    async def get(session: AsyncSession, user_id: uuid.UUID) -> User | None:
        result = await session.execute(select(User).where(User.id == user_id))
        return result.scalar_one_or_none()

    @staticmethod
    async def set_status(session: AsyncSession, user: User, status: UserStatus) -> User:
        user.status = status
        session.add(user)
        await session.flush()
        return user
