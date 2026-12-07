from __future__ import annotations

from app.core.config import Settings
from app.providers.sms.base import SmsResult


class MockSmsProvider:
    """In-memory SMS test double, enabled only in development and test."""

    def __init__(self, settings: Settings) -> None:
        self._enabled = settings.APP_ENV in ("development", "test")
        self._last_code_by_phone: dict[str, str] = {}

    async def send_otp(self, phone_e164: str, code: str) -> SmsResult:
        if not self._enabled:
            return SmsResult(status="unavailable")
        self._last_code_by_phone[phone_e164] = code
        return SmsResult(status="accepted")

    def last_code_for(self, phone_e164: str) -> str | None:
        return self._last_code_by_phone.get(phone_e164)
