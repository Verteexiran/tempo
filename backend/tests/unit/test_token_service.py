from __future__ import annotations

import uuid
from datetime import timedelta

import jwt
import pytest

from app.core.clock import utc_now
from app.core.config import Settings
from app.services.token_service import (
    TokenService,
    _jwt_decode_access,
    _jwt_encode_access,
    _jwt_encode_refresh,
    _refresh_token_hash,
)


def _settings(key="12345678901234567890123456789012", **overrides):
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


def test_jwt_expired_tampered_and_wrong_typ() -> None:
    settings = _settings()
    sid = uuid.uuid4()
    now = utc_now()
    expired = jwt.encode(
        {
            "sub": str(uuid.uuid4()),
            "sid": str(sid),
            "jti": str(uuid.uuid4()),
            "iat": now - timedelta(minutes=20),
            "exp": now - timedelta(minutes=5),
            "typ": "access",
        },
        settings.JWT_SECRET.get_secret_value(),
        algorithm="HS256",
    )
    with pytest.raises(jwt.InvalidTokenError):
        _jwt_decode_access(expired, settings)

    valid = _jwt_encode_access(uuid.uuid4(), sid, uuid.uuid4(), settings)
    with pytest.raises(jwt.InvalidTokenError):
        _jwt_decode_access(valid[:-1] + ("A" if valid[-1] != "A" else "B"), settings)

    wrong_type = jwt.encode(
        {
            "sub": str(uuid.uuid4()),
            "sid": str(sid),
            "jti": str(uuid.uuid4()),
            "iat": now,
            "exp": now + timedelta(minutes=5),
            "typ": "refresh",
        },
        settings.JWT_SECRET.get_secret_value(),
        algorithm="HS256",
    )
    payload = _jwt_decode_access(wrong_type, settings)
    assert payload["typ"] == "refresh"


def test_jwt_alg_none_is_rejected() -> None:
    settings = _settings()
    payload = {
        "sub": str(uuid.uuid4()),
        "sid": str(uuid.uuid4()),
        "jti": str(uuid.uuid4()),
        "iat": utc_now(),
        "exp": utc_now() + timedelta(minutes=5),
        "typ": "access",
    }
    token = jwt.encode(payload, key="", algorithm="none")
    with pytest.raises(jwt.InvalidAlgorithmError):
        _jwt_decode_access(token, settings)
