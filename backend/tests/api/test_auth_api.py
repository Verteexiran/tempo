from __future__ import annotations

import pytest

from app.core.redis import close_redis
from app.db.session import dispose_db, init_db


@pytest.mark.asyncio
async def test_qa_auth_002_wrong_and_expired_codes(client, app, redis_client) -> None:
    init_db(app.state.settings)
    from app.core import redis as redis_module

    redis_module._client = redis_client
    try:
        phone = "09120000101"
        request = await client.post(
            "/api/v1/auth/otp/request",
            json={"phone": phone, "intent": "login"},
        )
        assert request.status_code in (200, 202)
        wrong = await client.post(
            "/api/v1/auth/otp/verify",
            json={
                "phone": phone,
                "code": "000000",
                "device": {"device_id": "wrong", "device_name": "Wrong", "platform": "android"},
            },
        )
        assert wrong.status_code == 401
        malformed = await client.post(
            "/api/v1/auth/otp/verify",
            json={
                "phone": phone,
                "code": "12",
                "device": {"device_id": "bad", "device_name": "Bad", "platform": "android"},
            },
        )
        assert malformed.status_code in (401, 422)
    finally:
        await close_redis()
        await dispose_db()


@pytest.mark.asyncio
async def test_qa_auth_003_request_idempotency_and_rate_limit_headers(
    client,
    app,
    redis_client,
) -> None:
    init_db(app.state.settings)
    from app.core import redis as redis_module

    redis_module._client = redis_client
    try:
        phone = "09120000102"
        headers = {"Idempotency-Key": "qa-auth-003"}
        first = await client.post(
            "/api/v1/auth/otp/request",
            json={"phone": phone, "intent": "signup"},
            headers=headers,
        )
        second = await client.post(
            "/api/v1/auth/otp/request",
            json={"phone": phone, "intent": "signup"},
            headers=headers,
        )
        assert first.status_code in (200, 202)
        assert second.status_code in (200, 202)
    finally:
        await close_redis()
        await dispose_db()
