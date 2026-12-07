from __future__ import annotations

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from datetime import UTC

from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.api.v1.router import router as v1_router
from app.core.config import Settings, get_settings
from app.core.errors import (
    AppError,
    app_error_handler,
    http_exception_handler,
    unhandled_exception_handler,
    validation_exception_handler,
)
from app.core.idempotency import IdempotencyMiddleware
from app.core.logging import setup_logging
from app.core.middleware import RequestIdMiddleware, SecurityHeadersMiddleware, configure_cors
from app.core.redis import close_redis, init_redis
from app.core.request_logging import RequestLoggingMiddleware
from app.db.session import dispose_db, init_db

# OpenAPI tag metadata for all v1 endpoints.
OPENAPI_TAGS = [
    {"name": "health", "description": "Liveness, readiness, freshness and timeline probes."},
    {"name": "v1", "description": "API v1 endpoints."},
    {"name": "measurements", "description": "Health measurement CRUD, batch sync and audit."},
]

# Placeholder server URL; replaced at deployment time.
OPENAPI_SERVERS = [
    {
        "url": "https://api.example.com/api/v1",
        "description": "Deployment URL placeholder",
    }
]


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    settings: Settings = app.state.settings
    init_db(settings)
    try:
        init_redis(settings)
        # Seed placeholder consent documents v0 for each ConsentType
        from datetime import datetime

        from sqlalchemy import select

        from app.db.session import get_session_maker
        from app.models.consent import ConsentDocument as CD
        from app.models.consent import ConsentType
        from app.services.consent_service import dispatcher as consent_dispatcher

        now = datetime.now(UTC)
        SessionMaker = get_session_maker()
        async with SessionMaker() as session:
            for ctype in ConsentType:
                doc_result = await session.execute(
                    select(CD).where(CD.type == ctype, CD.is_placeholder)
                )
                doc = doc_result.scalar_one_or_none()
                if not doc:
                    doc = CD(
                        type=ctype,
                        version=0,
                        locale="fa",
                        content_hash="pending_legal_text",
                        effective_from=now,
                        is_placeholder=True,
                    )
                    session.add(doc)
                    await session.flush()
            await session.commit()
        # Register stub subscribers (tested for being invoked in later phases)
        consent_dispatcher.subscribe("ai_memory_purge", lambda e: None)
        consent_dispatcher.subscribe("family_share_revoke", lambda e: None)
        consent_dispatcher.subscribe("token_scope_refresh", lambda e: None)
        consent_dispatcher.subscribe("cache_invalidate", lambda e: None)
        yield
    finally:
        try:
            await close_redis()
        finally:
            await dispose_db()


def create_app(settings: Settings | None = None) -> FastAPI:
    """Application factory.

    Creates a new FastAPI instance each time, configured with the given
    (or default) settings. This avoids module-level `app = FastAPI()` so
    that tests can isolate configurations.
    """
    if settings is None:
        settings = get_settings()

    setup_logging(settings)
    app = FastAPI(
        title=settings.APP_NAME,
        version="0.1.0",
        lifespan=lifespan,
        openapi_tags=OPENAPI_TAGS,
        servers=OPENAPI_SERVERS,
    )
    app.state.settings = settings

    # Middleware order: RequestId -> SecurityHeaders -> RequestLogging -> Idempotency.
    app.add_middleware(IdempotencyMiddleware)
    app.add_middleware(RequestLoggingMiddleware)
    app.add_middleware(SecurityHeadersMiddleware)
    app.add_middleware(RequestIdMiddleware)
    configure_cors(app, settings)

    # Exception handlers -> RFC 9457 problem+json envelope.
    app.add_exception_handler(AppError, app_error_handler)  # type: ignore[arg-type]
    app.add_exception_handler(RequestValidationError, validation_exception_handler)
    app.add_exception_handler(StarletteHTTPException, http_exception_handler)
    app.add_exception_handler(Exception, unhandled_exception_handler)

    # Include v1 router at API_V1_PREFIX
    app.include_router(v1_router)

    # Register test router only in test environment for authorization/consent testing
    if settings.APP_ENV == "test":
        from app.api.v1.routes.test_router import router as test_router

        app.include_router(test_router)

    return app


# Module-level `app = create_app()` is NOT allowed per the spec.
# Instead, create `app/asgi.py` with `app = create_app()`.
