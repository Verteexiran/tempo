from __future__ import annotations

from typing import Literal, Optional
from pydantic import SecretStr, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="TEMPO_")

    # Application
    APP_ENV: Literal["development", "test", "production"] = "development"
    APP_NAME: str = "TEMPO API"
    API_V1_PREFIX: str = "/api/v1"

    # Database
    DATABASE_URL: str
    TEST_DATABASE_URL: str | None = None

    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"

    # JWT
    JWT_SECRET: SecretStr
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_TTL_SECONDS: int = 900       # 15 minutes
    REFRESH_TOKEN_TTL_SECONDS: int = 2592000  # 30 days

    # OTP
    OTP_TTL_SECONDS: int = 120       # 2 minutes
    OTP_MAX_ATTEMPTS: int = 5
    OTP_RESEND_COOLDOWN_SECONDS: int = 60

    # Security
    PHONE_HASH_PEPPER: SecretStr
    DATA_ENCRYPTION_KEY: SecretStr

    # Development flags
    DEV_OTP_FIXTURE_ENABLED: bool = False
    DEV_OTP_FIXTURE_CODE: str | None = None

    # SMS Provider
    SMS_PROVIDER: Literal["mock", "kavenegar"] = "mock"
    KAVENEGAR_API_KEY: SecretStr | None = None
    KAVENEGAR_OTP_TEMPLATE: str | None = None

    # Logging
    LOG_LEVEL: str = "INFO"

    @model_validator(mode="after")
    def validate_production_guards(self) -> "Settings":
        """Raise on startup if production-mode dev flags are enabled."""
        if self.APP_ENV == "production":
            if self.DEV_OTP_FIXTURE_ENABLED:
                raise ValueError("DEV_OTP_FIXTURE_ENABLED must be False in production")
            if self.SMS_PROVIDER == "mock":
                raise ValueError("SMS_PROVIDER must be 'kavenegar' in production (or configured)")
            # Check for default/empty secrets
            if self.PHONE_HASH_PEPPER.get_secret_value() in ("", "__MISSING__"):
                raise ValueError("PHONE_HASH_PEPPER must be set in production")
            if self.DATA_ENCRYPTION_KEY.get_secret_value() in ("", "__MISSING__"):
                raise ValueError("DATA_ENCRYPTION_KEY must be set in production")
            if self.KAVENEGAR_API_KEY is not None and self.KAVENEGAR_API_KEY.get_secret_value() in ("", "__MISSING__"):
                raise ValueError("KAVENEGAR_API_KEY must be set in production")
        return self


def get_settings() -> Settings:
    """Cached settings getter."""
    if not hasattr(get_settings, "_settings"):
        get_settings._settings = Settings()
    return get_settings._settings