from __future__ import annotations

import uuid
from datetime import UTC, datetime, timedelta

import pytest

from app.core.config import Settings
from app.core.crypto import hmac_sha256_hex
from app.models.user import OnboardingState, User, UserStatus
from app.repositories.session_repository import SessionRepository
from app.repositories.user_repository import UserRepository


@pytest.mark.asyncio
async def test_user_repository_stores_no_plaintext_phone(db_session, settings: Settings) -> None:
    phone = "09123456789"
    user = await UserRepository.create(db_session, phone_raw=phone, settings=settings)
    await db_session.flush()

    persisted = await db_session.get(User, user.id)
    assert persisted is not None
    assert persisted.phone_hash != phone
    assert phone not in persisted.phone_encrypted
    assert persisted.phone_hash == hmac_sha256_hex(phone_e164(phone), settings.PHONE_HASH_PEPPER)
    assert await UserRepository.get_by_phone_hash(db_session, persisted.phone_hash) == persisted
    assert await UserRepository.get(db_session, user.id) == persisted

    updated = await UserRepository.set_status(db_session, persisted, UserStatus.active)
    assert updated.status == UserStatus.active
    assert updated.onboarding_state == OnboardingState.not_started


def phone_e164(phone: str) -> str:
    from app.core.phone import normalize_iran_mobile

    normalized = normalize_iran_mobile(phone)
    assert normalized is not None
    return normalized


@pytest.mark.asyncio
async def test_session_repository_lifecycle(db_session, settings: Settings) -> None:
    user = await UserRepository.create(db_session, phone_raw="09123456789", settings=settings)
    family_id = uuid.uuid4()
    session = await SessionRepository.create(
        db_session,
        user_id=user.id,
        device_id="device-1",
        device_name="Android device",
        platform="android",
        refresh_token_hash="a" * 64,
        token_family_id=family_id,
        expires_at=datetime.now(UTC) + timedelta(days=1),
    )
    assert session.created_at.tzinfo is not None
    assert (
        await SessionRepository.get_by_refresh_hash(db_session, session.refresh_token_hash)
        == session
    )
    assert await SessionRepository.list_active(db_session, user.id) == [session]

    await SessionRepository.revoke_family(db_session, family_id)
    assert session.revoked_at is not None
    assert await SessionRepository.list_active(db_session, user.id) == []
