from __future__ import annotations

from app.core.config import Settings
from app.services.token_service import (
    TokenService,
    _jwt_decode_access,
    _jwt_encode_access,
    _jwt_encode_refresh,
    _refresh_token_hash,
)


def _settings(key="test-secret", **overrides):
    base = dict(
        APP_ENV="test",
        DATABASE_URL="postgresql+asyncpg://localhost/test",
        REDIS_URL="redis://localhost:6379/0",
        JWT_SECRET=key,
        PHONE_HASH_PEPPER="test-pepper",
        DATA_ENCRYPTION_KEY="MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=",
        LOG_LEVEL="INFO",
    )
    base.update(overrides)
    return Settings(**base)


def test_jwt_encode_access():
    settings = _settings()
    user_id = "test-user"
    sid = "test-sid"
    jti = "test-jti"
    token = _jwt_encode_access(user_id, sid, jti, settings)
    assert isinstance(token, str)
    payload = _jwt_decode_access(token, settings)
    assert payload["sub"] == user_id
    assert payload["sid"] == sid
    assert payload["typ"] == "access"


def test_jwt_encode_refresh():
    refresh = _jwt_encode_refresh()
    assert isinstance(refresh, str)
    assert len(refresh) == 43
    h = _refresh_token_hash(refresh)
    assert len(h) == 64


def test_token_service_has_methods():
    settings = _settings()
    svc = TokenService(settings=settings)
    assert hasattr(svc, "issue_session")
    assert hasattr(svc, "refresh")
    assert hasattr(svc, "verify_access")
    assert hasattr(svc, "revoke_session")
    assert hasattr(svc, "revoke_all_for_user")
