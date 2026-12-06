"""Live health endpoint test."""

import pytest


@pytest.mark.asyncio
async def test_health_live(client) -> None:
    """GET /api/v1/health/live should return 200 and {"status":"ok"}."""
    response = await client.get("/api/v1/health/live")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
