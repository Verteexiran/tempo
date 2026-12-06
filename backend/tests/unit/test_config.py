"""Unit tests for TEMPO config production guards."""

from typing import Any

import pytest

from app.core.config import get_settings, Settings


def test_production_guard_raises_when_dev_otp_enabled() -> None:
    """In production, DEV_OTP_FIXTURE_ENABLED must be False."""
    with pytest.raises(ValueError, match="DEV_OTP_FIXTURE_ENABLED must be False in production"):
        Settings(
            APP_ENV="production",
            DEV_OTP_FIXTURE_ENABLED=True,  # type: ignore[arg-type]
            DATABASE_URL="postgresql+asyncpg://localhost/test",
            REDIS_URL="redis://localhost:6379/0",
            JWT_SECRET="secret",
            PHONE_HASH_PEPPER="pepper",
            DATA_ENCRYPTION_KEY="key",
            LOG_LEVEL="INFO",
        )


def test_production_guard_raises_when_sms_mock() -> None:
    """In production, SMS_PROVIDER must not be 'mock'."""
    with pytest.raises(ValueError, match="SMS_PROVIDER must be .kavenegar. in production"):
        Settings(
            APP_ENV="production",
            SMS_PROVIDER="mock",  # type: ignore[arg-type]
            DATABASE_URL="postgresql+asyncpg://localhost/test",
            REDIS_URL="redis://localhost:6379/0",
            JWT_SECRET="secret",
            PHONE_HASH_PEPPER="pepper",
            DATA_ENCRYPTION_KEY="key",
            LOG_LEVEL="INFO",
        )


def test_production_guard_raises_when_empty_phone_pepper() -> None:
    """In production, PHONE_HASH_PEPPER must not be empty."""
    with pytest.raises(ValueError, match="PHONE_HASH_PEPPER must be set in production"):
        Settings(
            APP_ENV="production",
            DEV_OTP_FIXTURE_ENABLED=False,  # type: ignore[arg-type]
            DATABASE_URL="postgresql+asyncpg://localhost/test",
            REDIS_URL="redis://localhost:6379/0",
            JWT_SECRET="secret",
            PHONE_HASH_PEPPER="",  # type: ignore[arg-type]
            DATA_ENCRYPTION_KEY="key",
            LOG_LEVEL="INFO",
        )


def test_production_guard_raises_when_empty_encryption_key() -> None:
    """In production, DATA_ENCRYPTION_KEY must not be empty."""
    with pytest.raises(ValueError, match="DATA_ENCRYPTION_KEY must be set in production"):
        Settings(
            APP_ENV="production",
            DEV_OTP_FIXTURE_ENABLED=False,  # type: ignore[arg-type]
            DATABASE_URL="postgresql+asyncpg://localhost/test",
            REDIS_URL="redis://localhost:6379/0",
            JWT_SECRET="secret",
            PHONE_HASH_PEPPER="pepper",
            DATA_ENCRYPTION_KEY="",  # type: ignore[arg-type]
            LOG_LEVEL="INFO",
        )


def test_development_defaults_ok() -> None:
    """In development, default/dev values should be accepted (no raise)."""
    # This should NOT raise because APP_ENV is "development"
    settings = Settings(
        APP_ENV="development",
        DEV_OTP_FIXTURE_ENABLED=True,  # type: ignore[arg-type]
        SMS_PROVIDER="mock",  # type: ignore[arg-type]
        DATABASE_URL="postgresql+asyncpg://localhost/test",
        REDIS_URL="redis://localhost:6379/0",
        JWT_SECRET="secret",
        PHONE_HASH_PEPPER="pepper",
        DATA_ENCRYPTION_KEY="key",
        LOG_LEVEL="INFO",
    )
    # If we get here without exception, the guard passed
    assert settings.APP_ENV == "development"


def test_test_env_otp_fixture_disabled_is_ok() -> None:
    """In test environment, DEV_OTP_FIXTURE_ENABLED=False is fine."""
    settings = Settings(
        APP_ENV="test",
        DEV_OTP_FIXTURE_ENABLED=False,  # type: ignore[arg-type]
        DATABASE_URL="postgresql+asyncpg://localhost/test",
        REDIS_URL="redis://localhost:6379/0",
        JWT_SECRET="secret",
        PHONE_HASH_PEPPER="pepper",
        DATA_ENCRYPTION_KEY="key",
        LOG_LEVEL="INFO",
    )
    assert settings.APP_ENV == "test"