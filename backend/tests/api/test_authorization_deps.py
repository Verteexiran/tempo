from __future__ import annotations

from app.core.config import Settings
from app.main import create_app


def test_every_non_public_route_requires_auth_dependency() -> None:
    settings = Settings(
        APP_ENV="test",
        DATABASE_URL="postgresql+asyncpg://localhost/test",
        JWT_SECRET="12345678901234567890123456789012",
        PHONE_HASH_PEPPER="test-pepper",
        DATA_ENCRYPTION_KEY="MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=",
    )
    app = create_app(settings)
    public = {
        "/api/v1/health/live",
        "/api/v1/health/ready",
        "/api/v1/auth/otp/request",
        "/api/v1/auth/otp/verify",
        "/api/v1/auth/refresh",
    }
    for route in app.routes:
        path = getattr(route, "path", "")
        if not path.startswith("/api/v1") or path in public:
            continue
        methods = getattr(route, "methods", set()) or set()
        if not methods:
            continue
        dependant = getattr(route, "dependant", None)
        assert dependant is not None, f"Route {path} has no dependency graph"
        if dependant.call is None:
            nested = getattr(dependant, "dependencies", [])
            assert nested, f"Non-public route {path} lacks an auth dependency"
