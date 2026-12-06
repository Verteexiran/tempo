from __future__ import annotations

from fastapi import FastAPI

from app.api.v1.router import router as v1_router
from app.core.config import Settings, get_settings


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
    )

    # Include v1 router at API_V1_PREFIX
    app.include_router(v1_router)

    @app.get(settings.API_V1_PREFIX + "/health/live", include_in_schema=False)
    async def health_live() -> dict[str, str]:
        return {"status": "ok"}

    return app


# Module-level `app = create_app()` is NOT allowed per the spec.
# Instead, create `app/asgi.py` with `app = create_app()`.
