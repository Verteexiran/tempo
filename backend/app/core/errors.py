from __future__ import annotations

import re
import unicodedata
from collections.abc import Mapping
from contextvars import ContextVar
from typing import Any

from fastapi import Request
from fastapi.responses import JSONResponse

request_id_var: ContextVar[str | None] = ContextVar("request_id", default=None)
_PHONE_PATTERN = re.compile(r"(?<!\d)(?:09\d{9}|\+989\d{9}|00989\d{9})(?!\d)")
_JWT_PATTERN = re.compile(r"(?<![A-Za-z0-9_-])[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+")


def get_request_id() -> str | None:
    return request_id_var.get()


class AppError(Exception):
    """Base application error with a stable machine-readable code."""

    def __init__(
        self,
        code: str,
        status: int,
        title: str,
        detail: str,
        extra: dict[str, Any] | None = None,
    ) -> None:
        self.code = code
        self.status = status
        self.title = title
        self.detail = detail
        self.extra = extra or {}
        super().__init__(detail)


class NotFoundError(AppError):
    def __init__(self, resource: str, detail: str | None = None) -> None:
        super().__init__(
            "resource.not_found",
            404,
            "Not found",
            detail or f"{resource} not found",
            {"resource": resource},
        )


class ConflictError(AppError):
    def __init__(
        self, detail: str, code: str = "conflict", extra: dict[str, Any] | None = None
    ) -> None:
        super().__init__(code, 409, "Conflict", detail, extra)


class ValidationFailedError(AppError):
    def __init__(
        self,
        detail: str,
        code: str = "validation_failed",
        errors: list[dict[str, Any]] | None = None,
    ) -> None:
        super().__init__(code, 422, "Validation failed", detail, {"errors": errors or []})


class UnauthorizedError(AppError):
    def __init__(self, detail: str = "Unauthorized", code: str = "auth.unauthorized") -> None:
        super().__init__(code, 401, "Unauthorized", detail)


class ForbiddenError(AppError):
    def __init__(
        self,
        detail: str = "Forbidden",
        code: str = "forbidden",
        extra: dict[str, Any] | None = None,
    ) -> None:
        super().__init__(code, 403, "Forbidden", detail, extra)


class RateLimitedError(AppError):
    def __init__(self, retry_after_seconds: int, detail: str = "Rate limit exceeded") -> None:
        self.retry_after_seconds = retry_after_seconds
        super().__init__(
            "rate_limited",
            429,
            "Rate limited",
            detail,
            {"retry_after_seconds": retry_after_seconds},
        )


class DependencyUnavailableError(AppError):
    def __init__(self, dependency: str, detail: str | None = None) -> None:
        self.dependency = dependency
        super().__init__(
            f"dependency.{dependency}_unavailable",
            503,
            "Dependency unavailable",
            detail or f"{dependency} is unavailable",
            {"dependency": dependency},
        )


class PreconditionFailedError(AppError):
    def __init__(self, detail: str, code: str = "precondition_failed") -> None:
        super().__init__(code, 412, "Precondition failed", detail)


def _sanitize_value(key: str, value: Any) -> Any:
    secret_keys = {
        "password",
        "otp",
        "code",
        "token",
        "access_token",
        "refresh_token",
        "authorization",
        "secret",
        "phone",
        "phone_e164",
        "national_id",
        "value",
        "systolic",
        "diastolic",
        "glucose",
        "heart_rate",
        "birth_date",
        "weight",
        "height",
    }
    if key.lower() in secret_keys:
        return "[REDACTED]"
    if isinstance(value, str):
        normalized = "".join(
            str(unicodedata.digit(char)) if char.isdecimal() else char for char in value
        )
        if _PHONE_PATTERN.search(normalized) or _JWT_PATTERN.search(value):
            return "[REDACTED]"
        return value
    if isinstance(value, Mapping):
        return {str(k): _sanitize_value(str(k), v) for k, v in value.items()}
    if isinstance(value, list):
        return [_sanitize_value("", item) for item in value]
    if isinstance(value, tuple):
        return tuple(_sanitize_value("", item) for item in value)
    return value


def _validation_entry(error: Mapping[str, Any]) -> dict[str, str]:
    location = error.get("loc", ())
    path = ".".join(str(part) for part in location[1:]) if location else ""
    return {
        "field": path,
        "code": "validation.invalid_field",
        "message": "Invalid value",
    }


def problem_response(
    *,
    status: int,
    code: str,
    title: str,
    detail: str,
    errors: list[dict[str, str]] | None = None,
    request_id: str | None = None,
    headers: dict[str, str] | None = None,
    extra: dict[str, Any] | None = None,
) -> JSONResponse:
    """Build an RFC 9457 problem+json response with the common TEMPO envelope."""
    safe_errors = _sanitize_value("errors", errors or [])
    body: dict[str, Any] = {
        "type": f"https://api.tempo.ir/problems/{code}",
        "title": title,
        "status": status,
        "code": code,
        "detail": _sanitize_value("detail", detail),
        "request_id": request_id or get_request_id(),
        "errors": safe_errors if isinstance(safe_errors, list) else [],
    }
    if extra:
        safe_extra = _sanitize_value("", extra)
        if isinstance(safe_extra, Mapping):
            for key, value in safe_extra.items():
                if key not in body:
                    body[key] = value
    return JSONResponse(
        status_code=status,
        content=body,
        headers=headers,
        media_type="application/problem+json",
    )


async def app_error_handler(_request: Request, exc: AppError) -> JSONResponse:
    errors = _sanitize_value("errors", exc.extra.get("errors", []))
    safe_errors = errors if isinstance(errors, list) else []
    extra = {key: value for key, value in exc.extra.items() if key != "errors"}
    return problem_response(
        status=exc.status,
        code=exc.code,
        title=exc.title,
        detail=exc.detail,
        errors=safe_errors,
        extra=extra,
    )


async def validation_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    raw_errors = getattr(exc, "errors", None)
    entries = raw_errors() if callable(raw_errors) else []
    errors = [_validation_entry(entry) for entry in entries if isinstance(entry, Mapping)]
    return problem_response(
        status=422,
        code="validation.invalid_request",
        title="Validation failed",
        detail="One or more fields are invalid",
        errors=errors,
    )


async def http_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    status = getattr(exc, "status_code", 500)
    title_by_status = {
        400: "Bad request",
        401: "Unauthorized",
        403: "Forbidden",
        404: "Not found",
        405: "Method not allowed",
        409: "Conflict",
        429: "Rate limited",
    }
    title = title_by_status.get(status, "Request failed")
    return problem_response(
        status=status,
        code=f"http.{status}",
        title=title,
        detail=title,
    )


async def unhandled_exception_handler(_request: Request, _exc: Exception) -> JSONResponse:
    return problem_response(
        status=500,
        code="internal.server_error",
        title="Internal server error",
        detail="An unexpected error occurred",
    )
