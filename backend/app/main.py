from __future__ import annotations

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.api.v1.router import router as v1_router
from app.core.config import Settings, get_settings
from app.core.redis import close_redis, init_redis
from app.db.session import dispose_db, init_db


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    settings = get_settings()
    init_db(settings)
    init_redis(settings)
    try:
        yield
    finally:
        await close_redis()
        await dispose_db()


def create_app(settings: Settings | None = None) -> FastAPI:
    """Application factory.

    Creates a new FastAPI instance each time, configured with the given
    (or default) settings. This avoids module-level `app = FastAPI()` so
    that tests can isolate configurations.
    """
    if settings is None:
        settings = get_settings()

    app = FastAPI(
        title=settings.APP_NAME,
        version="0.1.0",
        lifespan=lifespan,
    )

    # Include v1 router at API_V1_PREFIX
    app.include_router(v1_router)

    return app


# Module-level `app = create_app()` is NOT allowed per the spec.
# Instead, create `app/asgi.py` with `app = create_app()`.
