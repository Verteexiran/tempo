from __future__ import annotations

import httpx
import pytest
from fastapi import FastAPI

from app.core.config import Settings
from app.main import create_app


def _app(settings: Settings) -> FastAPI:
    app = create_app(settings)

    @app.get("/api/v1/test/{resource_id}")
    async def test_route(resource_id: str) -> dict[str, str]:
        return {"status": "ok"}

    return app


@pytest.mark.asyncio
async def test_request_logs_template_without_query_body_or_secrets(
    settings: Settings, capfd
) -> None:
    transport = httpx.ASGITransport(app=_app(settings))
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get(
            "/api/v1/test/09123456789?phone=09123456789&token=header.payload.signature",
            headers={"Authorization": "Bearer header.payload.signature"},
        )
    assert response.status_code == 200
    log_output = capfd.readouterr().out
    assert "/api/v1/test/{resource_id}" in log_output
    assert "09123456789" not in log_output
    assert "header.payload.signature" not in log_output
    assert "?phone=" not in log_output
    assert "GET" in log_output
    assert "200" in log_output
    assert "duration_ms" in log_output
