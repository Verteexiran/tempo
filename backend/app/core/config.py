from __future__ import annotations

from typing import Literal

from pydantic import AliasChoices, Field, SecretStr, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


def _is_default_secret(value: SecretStr) -> bool:
    """Return True if a secret is unset or a placeholder default value."""
    return value.get_secret_value() in ("", "__MISSING__")


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="TEMPO_", populate_by_name=True)

    # Application
    APP_ENV: Literal["development", "test", "production"] = Field(
        default="development",
        validation_alias=AliasChoices("APP_ENV", "TEMPO_APP_ENV"),
    )
    APP_NAME: str = "TEMPO API"
    API_V1_PREFIX: str = "/api/v1"

    # Database
    DATABASE_URL: str = Field(validation_alias=AliasChoices("DATABASE_URL", "TEMPO_DATABASE_URL"))
    TEST_DATABASE_URL: str | None = Field(
        default=None,
        validation_alias=AliasChoices("TEST_DATABASE_URL", "TEMPO_TEST_DATABASE_URL"),
    )

    # Redis
    REDIS_URL: str = Field(
        default="redis://localhost:6379/0",
        validation_alias=AliasChoices("REDIS_URL", "TEMPO_REDIS_URL"),
    )

    # JWT
    JWT_SECRET: SecretStr = Field(validation_alias=AliasChoices("JWT_SECRET", "TEMPO_JWT_SECRET"))
    JWT_ALGORITHM: Literal["HS256", "HS384", "HS512"] = "HS256"
    ACCESS_TOKEN_TTL_SECONDS: int = 900  # 15 minutes
    REFRESH_TOKEN_TTL_SECONDS: int = 2592000  # 30 days

    # OTP
    OTP_TTL_SECONDS: int = 120  # 2 minutes
    OTP_MAX_ATTEMPTS: int = 5
    OTP_RESEND_COOLDOWN_SECONDS: int = 60
    OTP_RATE_LIMIT_PER_PHONE_MAX: int = 3
    OTP_RATE_LIMIT_PER_PHONE_WINDOW_SECONDS: int = 3600
    OTP_RATE_LIMIT_PER_IP_MAX: int = 10
    OTP_RATE_LIMIT_PER_IP_WINDOW_SECONDS: int = 3600
    OTP_LOCK_SECONDS: int = 300

    # Security
    PHONE_HASH_PEPPER: SecretStr = Field(
        validation_alias=AliasChoices("PHONE_HASH_PEPPER", "TEMPO_PHONE_HASH_PEPPER")
    )
    DATA_ENCRYPTION_KEY: SecretStr = Field(
        validation_alias=AliasChoices("DATA_ENCRYPTION_KEY", "TEMPO_DATA_ENCRYPTION_KEY")
    )

    # Development flags
    DEV_OTP_FIXTURE_ENABLED: bool = Field(
        default=False,
        validation_alias=AliasChoices(
            "DEV_OTP_FIXTURE_ENABLED",
            "TEMPO_DEV_OTP_FIXTURE_ENABLED",
        ),
    )
    DEV_OTP_FIXTURE_CODE: str | None = Field(
        default=None,
        validation_alias=AliasChoices(
            "DEV_OTP_FIXTURE_CODE",
            "TEMPO_DEV_OTP_FIXTURE_CODE",
        ),
    )

    # Input sanity bounds only; they are not clinical thresholds.
    PROFILE_HEIGHT_MIN_CM: float = 50
    PROFILE_HEIGHT_MAX_CM: float = 260
    PROFILE_WEIGHT_MIN_KG: float = 2
    PROFILE_WEIGHT_MAX_KG: float = 500

    # Freshness staleness thresholds per metric (seconds), as a JSON object.
    # Missing metric -> unconfigured (never guessed).
    FRESHNESS_THRESHOLDS_JSON: str = "{}"

    # SMS Provider
    SMS_PROVIDER: Literal["mock", "kavenegar"] = Field(
        default="mock",
        validation_alias=AliasChoices("SMS_PROVIDER", "TEMPO_SMS_PROVIDER"),
    )
    KAVENEGAR_API_KEY: SecretStr | None = None
    KAVENEGAR_OTP_TEMPLATE: str | None = None
    KAVENEGAR_BASE_URL: str = "https://api.kavenegar.com/v1"

    # CORS (disabled by default: empty list means no CORS middleware)
    CORS_ORIGINS: list[str] = []

    # Logging
    LOG_LEVEL: str = "INFO"

    @model_validator(mode="after")
    def validate_production_guards(self) -> Settings:
        """Raise on startup if production-mode dev flags are enabled."""
        if self.APP_ENV == "production":
            if self.DEV_OTP_FIXTURE_ENABLED:
                raise ValueError("DEV_OTP_FIXTURE_ENABLED must be False in production")
            if self.DEV_OTP_FIXTURE_CODE is not None:
                raise ValueError("DEV_OTP_FIXTURE_CODE must not be set in production")
            if self.SMS_PROVIDER == "mock":
                raise ValueError("SMS_PROVIDER must be 'kavenegar' in production (or configured)")
            # Check for default/empty secrets
            if _is_default_secret(self.PHONE_HASH_PEPPER):
                raise ValueError("PHONE_HASH_PEPPER must be set in production")
            if _is_default_secret(self.DATA_ENCRYPTION_KEY):
                raise ValueError("DATA_ENCRYPTION_KEY must be set in production")
            if self.KAVENEGAR_API_KEY is not None and _is_default_secret(self.KAVENEGAR_API_KEY):
                raise ValueError("KAVENEGAR_API_KEY must be set in production")
        elif self.DEV_OTP_FIXTURE_CODE is not None and (
            len(self.DEV_OTP_FIXTURE_CODE) != 6 or not self.DEV_OTP_FIXTURE_CODE.isdigit()
        ):
            raise ValueError("DEV_OTP_FIXTURE_CODE must be a six-digit code")
        return self


_settings_cache: Settings | None = None


def get_settings() -> Settings:
    """Cached settings getter."""
    global _settings_cache
    if _settings_cache is None:
        _settings_cache = Settings()  # type: ignore[call-arg]
    return _settings_cache
