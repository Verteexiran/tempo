from __future__ import annotations

from dataclasses import dataclass
from typing import Literal, Protocol


@dataclass(frozen=True)
class SmsResult:
    """Result returned by an SMS provider after sending an OTP."""

    status: Literal["accepted", "rejected", "unavailable"]
    provider_message_id: str | None = None


class SmsProvider(Protocol):
    """Protocol for SMS providers that send OTP codes."""

    async def send_otp(self, phone_e164: str, code: str) -> SmsResult: ...
