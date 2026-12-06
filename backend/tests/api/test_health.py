"""Live health endpoint test."""

from typing import Any

import pytest
from httpx import AsyncClient, ASGITransport

from app.main import create_app
from app.core.config import get_settings, Settings


@pytest.mark.asyncio
async def test_health_live() -> None:
    """GET /api/v1/health/live should return {"status":"ok"}."""
    app = create_app()  # type: ignore[call-override]

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/v1/health/live")
        assert response.status_code == 200
        data: Any = response.json()
        assert data == {"status": "ok"}