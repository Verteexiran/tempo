from __future__ import annotations

import base64
import hashlib
import json
import re
from collections.abc import Awaitable, Callable
from typing import Any

from fastapi import Header, HTTPException, Request, Response, status
from starlette.middleware.base import BaseHTTPMiddleware

from app.core.errors import get_request_id, problem_response
from app.core.redis import get_redis

IDEMPOTENCY_KEY_HEADER = "Idempotency-Key"
IDEMPOTENT_REPLAY_HEADER = "Idempotent-Replay"
KEY_PATTERN = re.compile(r"[A-Za-z0-9_-]{8,64}\Z")
TTL_SECONDS = 24 * 60 * 60


def _request_hash(request: Request, body: bytes) -> str:
    digest = hashlib.sha256()
    digest.update(request.method.encode("ascii"))
    digest.update(b"\0")
    digest.update(request.url.path.encode("utf-8"))
    digest.update(b"\0")
    digest.update(request.url.query.encode("utf-8"))
    digest.update(b"\0")
    digest.update(body)
    return digest.hexdigest()


def _scope(request: Request) -> str:
    user_id = getattr(request.state, "user_id", None)
    if user_id is None:
        user = getattr(request.state, "user", None)
        user_id = getattr(user, "id", None)
    if user_id is not None:
        return str(user_id)
    authorization = request.headers.get("Authorization", "")
    scheme, _, credential = authorization.partition(" ")
    if scheme.lower() == "bearer" and credential:
        return hashlib.sha256(credential.encode("utf-8")).hexdigest()
    return "anon"


def _cache_key(scope: str, idempotency_key: str) -> str:
    scope_hash = hashlib.sha256(scope.encode("utf-8")).hexdigest()
    return f"idempotency:{scope_hash}:{idempotency_key}"


def _problem(status: int, code: str, title: str, detail: str) -> Response:
    return problem_response(
        status=status,
        code=code,
        title=title,
        detail=detail,
        request_id=get_request_id(),
    )


async def _read_response_body(response: Response) -> bytes:
    chunks: list[bytes] = []
    body_iterator = getattr(response, "body_iterator", None)
    if body_iterator is not None:
        async for chunk in body_iterator:
            if isinstance(chunk, str):
                chunks.append(chunk.encode("utf-8"))
            elif isinstance(chunk, memoryview):
                chunks.append(chunk.tobytes())
            else:
                chunks.append(chunk)
        return b"".join(chunks)
    body = getattr(response, "body", b"")
    if isinstance(body, memoryview):
        return body.tobytes()
    return body if isinstance(body, bytes) else bytes(body)


class IdempotencyMiddleware(BaseHTTPMiddleware):
    """Cache completed POST responses by caller scope, key, and request hash."""

    async def dispatch(
        self, request: Request, call_next: Callable[[Request], Awaitable[Response]]
    ) -> Response:
        raw_key = request.headers.get(IDEMPOTENCY_KEY_HEADER)
        if request.method != "POST" or raw_key is None:
            return await call_next(request)
        if KEY_PATTERN.fullmatch(raw_key) is None:
            return _problem(
                400,
                "idempotency.invalid_key",
                "Invalid idempotency key",
                "Idempotency-Key must be 8-64 characters using letters, digits, _ or -",
            )

        try:
            redis = get_redis()
        except RuntimeError:
            return _problem(
                503,
                "dependency.redis_unavailable",
                "Dependency unavailable",
                "redis is unavailable",
            )

        body = await request.body()
        request_hash = _request_hash(request, body)
        redis_key = _cache_key(_scope(request), raw_key)
        pending = json.dumps({"request_hash": request_hash, "pending": True})

        try:
            acquired = await redis.set(redis_key, pending, ex=TTL_SECONDS, nx=True)
            if not acquired:
                cached_value = await redis.get(redis_key)
                if cached_value is None:
                    return _problem(
                        409,
                        "idempotency.in_progress",
                        "Request in progress",
                        "A request with this idempotency key is in progress",
                    )
                cached = json.loads(cached_value)
                if cached.get("request_hash") != request_hash:
                    return _problem(
                        409,
                        "idempotency.key_reuse",
                        "Conflict",
                        "Idempotency-Key reused with a different request",
                    )
                if cached.get("pending"):
                    return _problem(
                        409,
                        "idempotency.in_progress",
                        "Request in progress",
                        "A request with this idempotency key is in progress",
                    )
                headers = dict(cached.get("headers", {}))
                headers[IDEMPOTENT_REPLAY_HEADER] = "true"
                content = base64.b64decode(cached["body"], validate=True)
                return Response(
                    content=content,
                    status_code=int(cached["status"]),
                    headers=headers,
                    background=None,
                )
        except Exception:
            return _problem(
                503,
                "dependency.redis_unavailable",
                "Dependency unavailable",
                "redis is unavailable",
            )

        request._body = body
        try:
            response = await call_next(request)
            response_body = await _read_response_body(response)
        except Exception:
            try:
                await redis.delete(redis_key)
            finally:
                raise

        headers = {
            key: value
            for key, value in response.headers.items()
            if key.lower() not in {"content-length", "transfer-encoding"}
        }
        try:
            response_data: dict[str, Any] = {
                "request_hash": request_hash,
                "status": response.status_code,
                "body": base64.b64encode(response_body).decode("ascii"),
                "headers": headers,
            }
            await redis.set(
                redis_key,
                json.dumps(response_data),
                ex=TTL_SECONDS,
            )
        except Exception:
            try:
                await redis.delete(redis_key)
            except Exception:
                return _problem(
                    503,
                    "dependency.redis_unavailable",
                    "Dependency unavailable",
                    "redis is unavailable",
                )
            return _problem(
                503,
                "dependency.redis_unavailable",
                "Dependency unavailable",
                "redis is unavailable",
            )

        headers.update(dict(response.headers))
        return Response(
            content=response_body,
            status_code=response.status_code,
            headers=headers,
            background=response.background,
        )


def verify_idempotency_key(
    idempotency_key: str | None = Header(default=None, alias="Idempotency-Key"),
) -> str | None:
    """Validate the ``Idempotency-Key`` header when present.

    Returns the key (or ``None`` when absent). Non-POST paths and requests
    without the key are left untouched by the middleware; this dependency is
    used by endpoints that want explicit validation.
    """
    if idempotency_key is None:
        return None
    if KEY_PATTERN.fullmatch(idempotency_key) is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Idempotency-Key must be 8-64 characters using letters, digits, _ or -",
        )
    return idempotency_key
