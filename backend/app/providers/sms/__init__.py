from __future__ import annotations

from app.core.config import Settings
from app.providers.sms.base import SmsProvider
from app.providers.sms.kavenegar import KavenegarSmsProvider
from app.providers.sms.mock import MockSmsProvider


def get_sms_provider(settings: Settings) -> SmsProvider:
    if settings.SMS_PROVIDER == "kavenegar":
        return KavenegarSmsProvider(settings)
    if settings.APP_ENV not in ("development", "test"):
        raise ValueError("Mock SMS provider is available only in development and test")
    return MockSmsProvider(settings)


__all__ = ["get_sms_provider"]
