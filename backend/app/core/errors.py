from __future__ import annotations

from typing import Any

from fastapi.responses import JSONResponse


class AppError(Exception):
    """Base application error with a stable, machine-readable code."""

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


class DependencyUnavailableError(AppError):
    """Raised when a downstream dependency (DB, Redis, provider, ...) is unavailable."""

    def __init__(self, dependency: str, detail: str | None = None) -> None:
        self.dependency = dependency
        super().__init__(
            code=f"dependency.{dependency}_unavailable",
            status=503,
            title="Dependency unavailable",
            detail=detail or f"{dependency} is unavailable",
            extra={"dependency": dependency},
        )


def problem_response(
    *,
    status: int,
    code: str,
    title: str,
    detail: str,
    errors: list[dict[str, str]] | None = None,
) -> JSONResponse:
    """Build an RFC 9457 application/problem+json response."""
    body: dict[str, Any] = {
        "type": f"https://api.tempo.ir/problems/{code}",
        "title": title,
        "status": status,
        "code": code,
        "detail": detail,
    }
    if errors:
        body["errors"] = errors
    return JSONResponse(status_code=status, content=body)
