from __future__ import annotations

import hashlib
import time
from collections.abc import Awaitable, Callable

import structlog
from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware
from structlog.contextvars import bind_contextvars, reset_contextvars

from app.core.errors import get_request_id


class RequestLoggingMiddleware(BaseHTTPMiddleware):
    """Log route metadata only; never record request bodies or query strings."""

    async def dispatch(
        self, request: Request, call_next: Callable[[Request], Awaitable[Response]]
    ) -> Response:
        user = getattr(request.state, "user", None)
        user_id = getattr(request.state, "user_id", None) or getattr(user, "id", None)
        context_tokens = bind_contextvars(
            request_id=get_request_id(),
            user_id=(
                hashlib.sha256(str(user_id).encode("utf-8")).hexdigest()
                if user_id is not None
                else None
            ),
        )
        started = time.monotonic()
        try:
            response = await call_next(request)
            route = request.scope.get("route")
            route_template = getattr(route, "path", "<unmatched>")
            structlog.get_logger().info(
                "http_request",
                method=request.method,
                route=route_template,
                status=response.status_code,
                duration_ms=round((time.monotonic() - started) * 1000, 2),
            )
            return response
        finally:
            reset_contextvars(**context_tokens)
