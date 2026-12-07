"""Unit tests for TEMPO error classes and problem+json envelope."""

from __future__ import annotations

from app.core.errors import (
    AppError,
    ConflictError,
    DependencyUnavailableError,
    ForbiddenError,
    NotFoundError,
    PreconditionFailedError,
    RateLimitedError,
    UnauthorizedError,
    ValidationFailedError,
)


def test_app_error_base_attributes() -> None:
    exc = AppError(
        code="test.code",
        status=418,
        title="Test",
        detail="test detail",
        extra={"k": "v"},
    )
    assert exc.code == "test.code"
    assert exc.status == 418
    assert exc.title == "Test"
    assert exc.detail == "test detail"
    assert exc.extra == {"k": "v"}
    assert str(exc) == "test detail"


def test_not_found_error() -> None:
    exc = NotFoundError("Patient")
    assert exc.code == "resource.not_found"
    assert exc.status == 404
    assert exc.title == "Not found"
    assert exc.detail == "Patient not found"
    assert exc.extra == {"resource": "Patient"}


def test_not_found_error_custom_detail() -> None:
    exc = NotFoundError("Patient", detail="custom not found")
    assert exc.detail == "custom not found"


def test_conflict_error() -> None:
    exc = ConflictError("already exists")
    assert exc.code == "conflict"
    assert exc.status == 409
    assert exc.title == "Conflict"
    assert exc.detail == "already exists"


def test_conflict_error_custom_code() -> None:
    exc = ConflictError("key reused", code="idempotency.key_reuse")
    assert exc.code == "idempotency.key_reuse"
    assert exc.status == 409


def test_validation_failed_error() -> None:
    exc = ValidationFailedError("field invalid")
    assert exc.code == "validation_failed"
    assert exc.status == 422
    assert exc.title == "Validation failed"
    assert exc.detail == "field invalid"
    assert exc.extra == {"errors": []}


def test_validation_failed_error_with_errors() -> None:
    exc = ValidationFailedError("field invalid", errors=[{"field": "phone", "code": "invalid"}])
    assert exc.extra == {"errors": [{"field": "phone", "code": "invalid"}]}


def test_unauthorized_error() -> None:
    exc = UnauthorizedError()
    assert exc.code == "auth.unauthorized"
    assert exc.status == 401
    assert exc.title == "Unauthorized"
    assert exc.detail == "Unauthorized"


def test_unauthorized_error_custom() -> None:
    exc = UnauthorizedError(detail="invalid otp", code="auth.otp_invalid")
    assert exc.code == "auth.otp_invalid"
    assert exc.detail == "invalid otp"


def test_forbidden_error() -> None:
    exc = ForbiddenError()
    assert exc.code == "forbidden"
    assert exc.status == 403
    assert exc.title == "Forbidden"


def test_forbidden_error_custom() -> None:
    exc = ForbiddenError(detail="consent required", code="consent.required")
    assert exc.code == "consent.required"
    assert exc.detail == "consent required"


def test_rate_limited_error() -> None:
    exc = RateLimitedError(retry_after_seconds=60)
    assert exc.code == "rate_limited"
    assert exc.status == 429
    assert exc.title == "Rate limited"
    assert exc.detail == "Rate limit exceeded"
    assert exc.retry_after_seconds == 60
    assert exc.extra == {"retry_after_seconds": 60}


def test_rate_limited_error_custom_detail() -> None:
    exc = RateLimitedError(retry_after_seconds=120, detail="slow down")
    assert exc.retry_after_seconds == 120
    assert exc.detail == "slow down"


def test_dependency_unavailable_error() -> None:
    exc = DependencyUnavailableError("redis")
    assert exc.code == "dependency.redis_unavailable"
    assert exc.status == 503
    assert exc.title == "Dependency unavailable"
    assert exc.detail == "redis is unavailable"
    assert exc.extra == {"dependency": "redis"}


def test_dependency_unavailable_error_custom_detail() -> None:
    exc = DependencyUnavailableError("db", detail="connection refused")
    assert exc.detail == "connection refused"


def test_precondition_failed_error() -> None:
    exc = PreconditionFailedError("stale state")
    assert exc.code == "precondition_failed"
    assert exc.status == 412
    assert exc.title == "Precondition failed"
    assert exc.detail == "stale state"
