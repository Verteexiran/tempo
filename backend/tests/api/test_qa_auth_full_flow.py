from __future__ import annotations

import pytest

from app.core.redis import close_redis
from app.db.session import dispose_db, init_db


@pytest.mark.asyncio
async def test_qa_auth_full_flow_fixture_verify_logout(
    client,
    app,
    redis_client,
) -> None:
    app.state.settings.DEV_OTP_FIXTURE_ENABLED = True
    app.state.settings.DEV_OTP_FIXTURE_CODE = "123456"
    init_db(app.state.settings)
    from app.core import redis as redis_module

    redis_module._client = redis_client

    try:
        phone = "09120000099"
        request = await client.post(
            "/api/v1/auth/otp/request",
            json={"phone": phone, "intent": "signup"},
        )
        assert request.status_code in (200, 202)

        verify = await client.post(
            "/api/v1/auth/otp/verify",
            json={
                "phone": phone,
                "code": "123456",
                "device": {
                    "device_id": "qa-full-flow",
                    "device_name": "QA Device",
                    "platform": "android",
                },
            },
        )
        assert verify.status_code == 200
        body = verify.json()
        access_token = body["access_token"]
        assert body["refresh_token"]
        assert body["user"]["onboarding_state"] == "not_started"

        sessions = await client.get(
            "/api/v1/auth/sessions",
            headers={"Authorization": f"Bearer {access_token}"},
        )
        assert sessions.status_code == 200

        refresh = await client.post(
            "/api/v1/auth/refresh",
            json={
                "refresh_token": body["refresh_token"],
                "device_id": "qa-full-flow",
            },
        )
        assert refresh.status_code == 200
        refresh_body = refresh.json()
        assert refresh_body["access_token"]
        assert refresh_body["refresh_token"]

        sessions_after_refresh = await client.get(
            "/api/v1/auth/sessions",
            headers={"Authorization": f"Bearer {refresh_body['access_token']}"},
        )
        assert sessions_after_refresh.status_code == 200

        logout_all = await client.post(
            "/api/v1/auth/logout-all",
            headers={"Authorization": f"Bearer {refresh_body['access_token']}"},
        )
        assert logout_all.status_code == 200

        reuse = await client.post(
            "/api/v1/auth/refresh",
            json={
                "refresh_token": body["refresh_token"],
                "device_id": "qa-full-flow",
            },
        )
        assert reuse.status_code == 401

        revoked = await client.get(
            "/api/v1/auth/sessions",
            headers={"Authorization": f"Bearer {access_token}"},
        )
        assert revoked.status_code == 401
    finally:
        await close_redis()
        await dispose_db()
