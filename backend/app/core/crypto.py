from __future__ import annotations

import base64
import binascii
import hashlib
import hmac
import os
from typing import Final

from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from pydantic import SecretStr

from app.core.config import Settings

ENCRYPTION_PREFIX: Final[str] = "v1:"
_NONCE_LENGTH: Final[int] = 12


def hmac_sha256_hex(value: str, pepper: SecretStr | str) -> str:
    """Return a keyed SHA-256 digest suitable for deterministic private lookups."""
    key = pepper.get_secret_value() if isinstance(pepper, SecretStr) else pepper
    return hmac.new(key.encode("utf-8"), value.encode("utf-8"), hashlib.sha256).hexdigest()


def sha256_hex(value: str) -> str:
    """Return the SHA-256 hex digest of a token."""
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def secure_random_token(nbytes: int = 32) -> str:
    """Return a cryptographically secure random token encoded as hex."""
    if nbytes < 1:
        raise ValueError("nbytes must be positive")
    return os.urandom(nbytes).hex()


def _get_encryption_key(settings: Settings) -> bytes:
    raw = settings.DATA_ENCRYPTION_KEY.get_secret_value()
    try:
        key = base64.b64decode(raw, validate=True)
    except (binascii.Error, ValueError) as exc:
        raise ValueError("DATA_ENCRYPTION_KEY must be valid base64") from exc
    if len(key) != 32:
        raise ValueError("DATA_ENCRYPTION_KEY must decode to exactly 32 bytes")
    return key


def encrypt_text(value: str, settings: Settings) -> str:
    """Encrypt text with AES-GCM using a random nonce and a versioned prefix."""
    nonce = os.urandom(_NONCE_LENGTH)
    ciphertext = AESGCM(_get_encryption_key(settings)).encrypt(nonce, value.encode("utf-8"), None)
    return (
        f"{ENCRYPTION_PREFIX}"
        f"{base64.b64encode(nonce).decode('ascii')}:"
        f"{base64.b64encode(ciphertext).decode('ascii')}"
    )


def decrypt_text(encrypted: str, settings: Settings) -> str:
    """Decrypt a value returned by :func:`encrypt_text`; tampering raises an error."""
    if not encrypted.startswith(ENCRYPTION_PREFIX):
        raise ValueError(f"Encrypted value must start with prefix '{ENCRYPTION_PREFIX}'")
    try:
        nonce_text, ciphertext_text = encrypted[len(ENCRYPTION_PREFIX) :].split(":", 1)
        nonce = base64.b64decode(nonce_text, validate=True)
        ciphertext = base64.b64decode(ciphertext_text, validate=True)
    except (ValueError, binascii.Error) as exc:
        raise ValueError("Malformed encrypted value") from exc
    if len(nonce) != _NONCE_LENGTH:
        raise ValueError("Malformed encrypted value")
    plaintext = AESGCM(_get_encryption_key(settings)).decrypt(nonce, ciphertext, None)
    return plaintext.decode("utf-8")
