from __future__ import annotations

import base64

import pytest
from cryptography.exceptions import InvalidTag

from app.core.config import Settings
from app.core.crypto import (
    decrypt_text,
    encrypt_text,
    hmac_sha256_hex,
    secure_random_token,
    sha256_hex,
)

_KEY_ONE = base64.b64encode(b"0123456789abcdef0123456789abcdef").decode("ascii")
_KEY_TWO = base64.b64encode(b"abcdef0123456789abcdef0123456789").decode("ascii")


def _settings(key: str = _KEY_ONE) -> Settings:
    return Settings(
        APP_ENV="test",
        DATABASE_URL="postgresql+asyncpg://localhost/test",
        JWT_SECRET="test-secret",
        PHONE_HASH_PEPPER="test-pepper",
        DATA_ENCRYPTION_KEY=key,
    )


def test_hmac_sha256_hex_is_stable_and_pepper_bound() -> None:
    digest = hmac_sha256_hex("value", "pepper")
    assert len(digest) == 64
    assert digest == hmac_sha256_hex("value", "pepper")
    assert digest != hmac_sha256_hex("value", "different")


def test_sha256_hex_and_secure_random_token() -> None:
    assert sha256_hex("token") == sha256_hex("token")
    assert len(secure_random_token(16)) == 32
    assert secure_random_token() != secure_random_token()
    with pytest.raises(ValueError):
        secure_random_token(0)


def test_encrypt_decrypt_roundtrip() -> None:
    settings = _settings()
    plaintext = "+989123456789"
    encrypted = encrypt_text(plaintext, settings)
    assert encrypted.startswith("v1:")
    assert decrypt_text(encrypted, settings) == plaintext


def test_encrypt_decrypt_rejects_wrong_key() -> None:
    encrypted = encrypt_text("sensitive", _settings())
    with pytest.raises(InvalidTag):
        decrypt_text(encrypted, _settings(_KEY_TWO))


def test_encrypt_decrypt_detects_tampering() -> None:
    encrypted = encrypt_text("sensitive", _settings())
    prefix, nonce, ciphertext = encrypted.split(":")
    changed = bytearray(base64.b64decode(ciphertext))
    changed[0] ^= 1
    payload = f"{prefix}:{nonce}:{base64.b64encode(changed).decode('ascii')}"
    with pytest.raises(InvalidTag):
        decrypt_text(payload, _settings())


def test_decrypt_rejects_unknown_or_malformed_format() -> None:
    with pytest.raises(ValueError, match="prefix"):
        decrypt_text("plaintext", _settings())
    with pytest.raises(ValueError, match="Malformed"):
        decrypt_text("v1:bad", _settings())
