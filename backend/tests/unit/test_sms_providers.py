from __future__ import annotations

import httpx
import pytest

from app.core.config import Settings
from app.providers.sms.kavenegar import KavenegarSmsProvider
from app.providers.sms.mock import MockSmsProvider


def _settings(**overrides: object) -> Settings:
    values: dict[str, object] = {
        "APP_ENV": "development",
        "DATABASE_URL": "postgresql+asyncpg://localhost/test",
        "JWT_SECRET": "12345678901234567890123456789012",
        "PHONE_HASH_PEPPER": "test-pepper",
        "DATA_ENCRYPTION_KEY": "MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=",
        "SMS_PROVIDER": "mock",
    }
    values.update(overrides)
    return Settings(**values)


@pytest.mark.asyncio
async def test_mock_sms_accepts_and_records_last_code() -> None:
    provider = MockSmsProvider(_settings())
    result = await provider.send_otp("+989120000001", "123456")
    assert result.status == "accepted"
    assert provider.last_code_for("+989120000001") == "123456"


@pytest.mark.asyncio
async def test_kavenegar_success_and_request_contains_credentials() -> None:
    seen: dict[str, object] = {}

    async def handler(request: httpx.Request) -> httpx.Response:
        seen["url"] = str(request.url)
        seen["params"] = dict(request.url.params)
        return httpx.Response(
            200,
            json={"return": {"status": 200}, "entries": [{"messageid": 123}]},
        )

    settings = _settings(
        SMS_PROVIDER="kavenegar",
        KAVENEGAR_API_KEY="test-api-key",
        KAVENEGAR_OTP_TEMPLATE="otp-template",
    )
    async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as client:
        provider = KavenegarSmsProvider(settings, client)
        result = await provider.send_otp("+989120000002", "654321")
    assert result.status == "accepted"
    assert seen["params"] == {
        "receptor": "989120000002",
        "token": "654321",
        "template": "otp-template",
    }
    assert "test-api-key" in str(seen["url"])


@pytest.mark.asyncio
async def test_kavenegar_rejects_and_retries_network_error() -> None:
    count = 0

    async def network_then_success(request: httpx.Request) -> httpx.Response:
        nonlocal count
        count += 1
        if count == 1:
            raise httpx.ConnectError("network down")
        return httpx.Response(
            200,
            json={"return": {"status": 200}, "entries": [{"messageid": 456}]},
        )

    settings = _settings(
        SMS_PROVIDER="kavenegar",
        KAVENEGAR_API_KEY="test-api-key",
        KAVENEGAR_OTP_TEMPLATE="otp-template",
    )
    async with httpx.AsyncClient(transport=httpx.MockTransport(network_then_success)) as client:
        provider = KavenegarSmsProvider(settings, client)
        result = await provider.send_otp("+989120000003", "111111")
    assert result.status == "accepted"
    assert count == 2


@pytest.mark.asyncio
async def test_kavenegar_provider_reject_and_unavailable_after_retry() -> None:
    async def reject(request: httpx.Request) -> httpx.Response:
        return httpx.Response(200, json={"return": {"status": 400}})

    settings = _settings(
        SMS_PROVIDER="kavenegar",
        KAVENEGAR_API_KEY="test-api-key",
        KAVENEGAR_OTP_TEMPLATE="otp-template",
    )
    async with httpx.AsyncClient(transport=httpx.MockTransport(reject)) as client:
        provider = KavenegarSmsProvider(settings, client)
        assert (await provider.send_otp("+989120000004", "222222")).status == "rejected"

    async def network(request: httpx.Request) -> httpx.Response:
        raise httpx.ConnectError("network down")

    async with httpx.AsyncClient(transport=httpx.MockTransport(network)) as client:
        provider = KavenegarSmsProvider(settings, client)
        assert (await provider.send_otp("+989120000005", "333333")).status == "unavailable"


@pytest.mark.asyncio
async def test_kavenegar_missing_config_and_http_status_rejection() -> None:
    missing = _settings(SMS_PROVIDER="kavenegar")
    provider = KavenegarSmsProvider(missing)
    assert (await provider.send_otp("+989120000006", "444444")).status == "unavailable"

    async def status_error(request: httpx.Request) -> httpx.Response:
        return httpx.Response(500, text="server error")

    configured = _settings(
        SMS_PROVIDER="kavenegar",
        KAVENEGAR_API_KEY="test-api-key",
        KAVENEGAR_OTP_TEMPLATE="otp-template",
    )
    async with httpx.AsyncClient(transport=httpx.MockTransport(status_error)) as client:
        provider = KavenegarSmsProvider(configured, client)
        assert (await provider.send_otp("+989120000007", "555555")).status == "rejected"
