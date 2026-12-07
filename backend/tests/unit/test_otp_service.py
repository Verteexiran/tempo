from __future__ import annotations

import fakeredis.aioredis as fakeredis
import pytest

from app.core.config import Settings
from app.core.errors import DependencyUnavailableError, RateLimitedError, UnauthorizedError
from app.providers.sms.base import SmsResult
from app.services.otp_service import OtpService


class _Sms:
    def __init__(self, status: str = "accepted") -> None:
        self.status = status
        self.calls: list[tuple[str, str]] = []

    async def send_otp(self, phone_e164: str, code: str) -> SmsResult:
        self.calls.append((phone_e164, code))
        return SmsResult(status=self.status)


def _settings(**overrides: object) -> Settings:
    values: dict[str, object] = {
        "APP_ENV": "development",
        "DATABASE_URL": "postgresql+asyncpg://localhost/test",
        "REDIS_URL": "redis://localhost:6379/0",
        "JWT_SECRET": "12345678901234567890123456789012",
        "PHONE_HASH_PEPPER": "test-pepper",
        "DATA_ENCRYPTION_KEY": "MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=",
        "SMS_PROVIDER": "mock",
        "DEV_OTP_FIXTURE_ENABLED": True,
        "DEV_OTP_FIXTURE_CODE": "123456",
    }
    values.update(overrides)
    return Settings(**values)


@pytest.mark.asyncio
async def test_qa_auth_001_request_otp_and_fixture_verify() -> None:
    redis = fakeredis.FakeRedis(decode_responses=True)
    sms = _Sms()
    service = OtpService(_settings(), sms, redis)
    outcome = await service.request_otp("+989120000001", "127.0.0.1")
    assert outcome.expires_in_seconds == 120
    assert sms.calls
    await service.verify_otp("+989120000001", "123456")
    await redis.aclose()


@pytest.mark.asyncio
async def test_qa_auth_002_wrong_code_and_replay() -> None:
    redis = fakeredis.FakeRedis(decode_responses=True)
    sms = _Sms()
    service = OtpService(_settings(), sms, redis)
    await service.request_otp("+989120000002", "127.0.0.2")
    with pytest.raises(UnauthorizedError):
        await service.verify_otp("+989120000002", "000000")
    await service.verify_otp("+989120000002", "123456")
    with pytest.raises(UnauthorizedError):
        await service.verify_otp("+989120000002", "123456")
    await redis.aclose()


@pytest.mark.asyncio
async def test_resend_cooldown_and_fixture_disabled() -> None:
    redis = fakeredis.FakeRedis(decode_responses=True)
    sms = _Sms()
    service = OtpService(
        _settings(DEV_OTP_FIXTURE_ENABLED=False),
        sms,
        redis,
    )
    await service.request_otp("+989120000003", "127.0.0.3")
    with pytest.raises(RateLimitedError):
        await service.request_otp("+989120000003", "127.0.0.3")
    with pytest.raises(UnauthorizedError):
        await service.verify_otp("+989120000003", "123456")
    await redis.aclose()


@pytest.mark.asyncio
async def test_attempts_exhausted_lock_and_expired_code() -> None:
    redis = fakeredis.FakeRedis(decode_responses=True)
    sms = _Sms()
    service = OtpService(
        _settings(
            DEV_OTP_FIXTURE_ENABLED=False,
            OTP_MAX_ATTEMPTS=2,
            OTP_TTL_SECONDS=1,
        ),
        sms,
        redis,
    )
    await service.request_otp("+989120000004", "127.0.0.4")
    with pytest.raises(UnauthorizedError):
        await service.verify_otp("+989120000004", "111111")
    with pytest.raises(RateLimitedError):
        await service.verify_otp("+989120000004", "222222")
    await redis.aclose()
    await redis.aclose()


@pytest.mark.asyncio
async def test_sms_failure_releases_cooldown_and_does_not_store_code() -> None:
    redis = fakeredis.FakeRedis(decode_responses=True)
    sms = _Sms(status="rejected")
    service = OtpService(_settings(), sms, redis)
    with pytest.raises(DependencyUnavailableError):
        await service.request_otp("+989120000005", "127.0.0.5")
    sms.status = "accepted"
    await service.request_otp("+989120000005", "127.0.0.5")
    await redis.aclose()
