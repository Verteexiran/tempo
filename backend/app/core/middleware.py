from __future__ import annotations

import uuid
from collections.abc import Awaitable, Callable

from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.base import BaseHTTPMiddleware

from app.core.config import Settings
from app.core.errors import request_id_var

REQUEST_ID_HEADER = "X-Request-ID"
IDEMPOTENT_REPLAY_HEADER = "Idempotent-Replay"


class RequestIdMiddleware(BaseHTTPMiddleware):
    """Assign and propagate a request id.

    Accepts ``X-Request-ID`` if it is a valid UUID, otherwise generates one.
    The id is echoed back in the response and stored in a contextvar so error
    handlers and loggers can include it.
    """

    async def dispatch(
        self, request: Request, call_next: Callable[[Request], Awaitable[Response]]
    ) -> Response:
        raw_id = request.headers.get(REQUEST_ID_HEADER)
        request_id: str
        if raw_id:
            try:
                request_id = str(uuid.UUID(raw_id))
            except ValueError:
                request_id = str(uuid.uuid4())
        else:
            request_id = str(uuid.uuid4())

        token = request_id_var.set(request_id)
        try:
            response = await call_next(request)
        finally:
            request_id_var.reset(token)

        response.headers[REQUEST_ID_HEADER] = request_id
        return response


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Set security-related headers on API responses."""

    async def dispatch(
        self, request: Request, call_next: Callable[[Request], Awaitable[Response]]
    ) -> Response:
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        if request.url.path.startswith("/api/"):
            response.headers["Cache-Control"] = "no-store"
        response.headers["X-Frame-Options"] = "DENY"
        return response


def configure_cors(app: FastAPI, settings: Settings) -> None:
    """Add CORS middleware only when origins are configured.

    With an empty ``CORS_ORIGINS`` list (the default), CORS is effectively
    disabled: no ``Access-Control-Allow-Origin`` header is emitted.
    """
    if settings.CORS_ORIGINS:
        app.add_middleware(
            CORSMiddleware,
            allow_origins=settings.CORS_ORIGINS,
            allow_credentials=True,
            allow_methods=["*"],
            allow_headers=["*"],
        )
