from __future__ import annotations

import logging
from typing import Any

import httpx

from app.core.config import Settings
from app.providers.sms.base import SmsResult

logger = logging.getLogger(__name__)


class KavenegarSmsProvider:
    """Kavenegar VerifyLookup adapter.

    Official API documentation: https://kavenegar.com/rest.html#verify_lookup
    Uses GET /v1/{API-KEY}/verify/lookup.json with receptor, token, and template.
    """

    def __init__(self, settings: Settings, client: httpx.AsyncClient | None = None) -> None:
        self._api_key = (
            settings.KAVENEGAR_API_KEY.get_secret_value()
            if settings.KAVENEGAR_API_KEY is not None
            else None
        )
        self._base_url = settings.KAVENEGAR_BASE_URL.rstrip("/")
        self._template = settings.KAVENEGAR_OTP_TEMPLATE
        self._client = client or httpx.AsyncClient(timeout=httpx.Timeout(5.0))
        self._owns_client = client is None

    async def aclose(self) -> None:
        if self._owns_client:
            await self._client.aclose()

    async def send_otp(self, phone_e164: str, code: str) -> SmsResult:
        if self._api_key is None or self._template is None:
            return SmsResult(status="unavailable")

        receptor = phone_e164.removeprefix("+")
        url = f"{self._base_url}/{self._api_key}/verify/lookup.json"
        params = {"receptor": receptor, "token": code, "template": self._template}

        for attempt in range(2):
            try:
                response = await self._client.get(url, params=params)
                response.raise_for_status()
                data: dict[str, Any] = response.json()
                returned_status = data.get("return", {}).get("status")
                if returned_status != 200:
                    logger.warning("Kavenegar rejected OTP request")
                    return SmsResult(status="rejected")
                entries = data.get("entries")
                entry = entries[0] if isinstance(entries, list) and entries else {}
                message_id = entry.get("messageid") if isinstance(entry, dict) else None
                return SmsResult(
                    status="accepted",
                    provider_message_id=str(message_id) if message_id is not None else None,
                )
            except httpx.NetworkError:
                if attempt == 0:
                    continue
                logger.warning("Kavenegar OTP request unavailable after retry")
                return SmsResult(status="unavailable")
            except (httpx.HTTPStatusError, ValueError):
                logger.warning("Kavenegar OTP request rejected")
                return SmsResult(status="rejected")
        return SmsResult(status="unavailable")
