from __future__ import annotations

from datetime import UTC, datetime, timedelta
from typing import Any

import jwt
from fastapi.security import OAuth2PasswordBearer

from app.core.config import Settings, get_settings
from app.core.crypto import sha256_hex

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/otp/verify")


def _settings() -> Settings:
    return get_settings()


def create_access_token(subject: str) -> str:
    """Create a short-lived JWT access token for the given subject (user id)."""
    settings = _settings()
    now = datetime.now(UTC)
    payload: dict[str, Any] = {
        "sub": subject,
        "iat": now,
        "exp": now + timedelta(seconds=settings.ACCESS_TOKEN_TTL_SECONDS),
        "type": "access",
    }
    return jwt.encode(
        payload,
        settings.JWT_SECRET.get_secret_value(),
        algorithm=settings.JWT_ALGORITHM,
    )


def create_refresh_token(subject: str) -> str:
    """Create a long-lived JWT refresh token for the given subject (user id)."""
    settings = _settings()
    now = datetime.now(UTC)
    payload: dict[str, Any] = {
        "sub": subject,
        "iat": now,
        "exp": now + timedelta(seconds=settings.REFRESH_TOKEN_TTL_SECONDS),
        "type": "refresh",
    }
    return jwt.encode(
        payload,
        settings.JWT_SECRET.get_secret_value(),
        algorithm=settings.JWT_ALGORITHM,
    )


def decode_access_token(token: str) -> dict[str, Any] | None:
    """Decode and validate an access token; returns None if invalid/expired."""
    return _decode_token(token, "access")


def decode_refresh_token(token: str, token_type: str = "refresh") -> dict[str, Any] | None:  # noqa: S107
    """Decode and validate a refresh token; returns None if invalid/expired."""
    return _decode_token(token, token_type)


def _decode_token(token: str, expected_type: str) -> dict[str, Any] | None:
    settings = _settings()
    try:
        payload = jwt.decode(
            token,
            settings.JWT_SECRET.get_secret_value(),
            algorithms=[settings.JWT_ALGORITHM],
        )
    except Exception:
        return None
    if payload.get("type") != expected_type:
        return None
    return payload


def hash_phone(phone: str) -> str:
    """Return a deterministic hash of a phone number for private lookups."""
    settings = _settings()
    from app.core.crypto import hmac_sha256_hex

    return hmac_sha256_hex(phone, settings.PHONE_HASH_PEPPER)


def hash_refresh_token(token: str) -> str:
    """Hash a refresh token for storage."""
    return sha256_hex(token)
