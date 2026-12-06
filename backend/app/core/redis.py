from __future__ import annotations

from redis.asyncio import Redis

from app.core.config import Settings

_client: Redis | None = None


def create_redis_client(settings: Settings) -> Redis:
    """Create an async Redis client from Settings.REDIS_URL."""
    return Redis.from_url(settings.REDIS_URL, decode_responses=True)


def init_redis(settings: Settings) -> None:
    """Initialize the shared Redis client from Settings (call on app startup)."""
    global _client
    _client = create_redis_client(settings)


def get_redis() -> Redis:
    """Return the shared Redis client."""
    if _client is None:
        raise RuntimeError("Redis is not initialized. Call init_redis() first.")
    return _client


async def close_redis() -> None:
    """Close the shared Redis client (call on app shutdown)."""
    global _client
    if _client is not None:
        await _client.aclose()
    _client = None
