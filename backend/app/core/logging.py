from __future__ import annotations

import hashlib
import logging
import re
from collections.abc import Mapping
from typing import Any

import structlog
from structlog.typing import EventDict, WrappedLogger

from app.core.config import Settings
from app.core.errors import get_request_id

_SECRET_KEYS = frozenset(
    {
        "phone",
        "phone_e164",
        "otp",
        "code",
        "token",
        "access_token",
        "refresh_token",
        "authorization",
        "password",
        "secret",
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
)
_IRANIAN_MOBILE = re.compile(r"(?:09\d{9}|\+989\d{9}|00989\d{9})\Z")
_JWT = re.compile(r"[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\Z")
_DIGIT_TRANSLATION = str.maketrans(
    "۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩",
    "01234567890123456789",
)


def _is_iranian_mobile(value: str) -> bool:
    return _IRANIAN_MOBILE.fullmatch(value.translate(_DIGIT_TRANSLATION)) is not None


def _is_jwt(value: str) -> bool:
    return _JWT.fullmatch(value) is not None


def _redact_value(key: str, value: Any) -> Any:
    if key.lower() in _SECRET_KEYS:
        return "[REDACTED]"
    if isinstance(value, str) and (_is_iranian_mobile(value) or _is_jwt(value)):
        return "[REDACTED]"
    if isinstance(value, Mapping):
        return {
            str(child_key): _redact_value(str(child_key), child)
            for child_key, child in value.items()
        }
    if isinstance(value, list):
        return [_redact_value("", item) for item in value]
    if isinstance(value, tuple):
        return tuple(_redact_value("", item) for item in value)
    return value


def redact_processor(_logger: WrappedLogger, _method_name: str, event_dict: EventDict) -> EventDict:
    """Redact sensitive field names and mobile/JWT-shaped strings recursively."""
    for key, value in tuple(event_dict.items()):
        event_dict[key] = _redact_value(key, value)
    return event_dict


def _bind_context_processor(
    _logger: WrappedLogger, _method_name: str, event_dict: EventDict
) -> EventDict:
    event_dict["request_id"] = get_request_id()
    user_id = event_dict.get("user_id")
    if isinstance(user_id, str):
        event_dict["user_id"] = hashlib.sha256(user_id.encode("utf-8")).hexdigest()
    return event_dict


def setup_logging(settings: Settings) -> None:
    """Configure structured logging and its final environment-appropriate renderer."""
    level = getattr(logging, settings.LOG_LEVEL.upper(), None)
    if not isinstance(level, int):
        raise ValueError(f"Invalid LOG_LEVEL: {settings.LOG_LEVEL}")

    renderer: structlog.typing.Processor = (
        structlog.dev.ConsoleRenderer()
        if settings.APP_ENV == "development"
        else structlog.processors.JSONRenderer()
    )
    structlog.configure(
        processors=[
            structlog.contextvars.merge_contextvars,
            structlog.processors.add_log_level,
            structlog.processors.TimeStamper(fmt="iso", utc=True),
            _bind_context_processor,
            redact_processor,
            renderer,
        ],
        wrapper_class=structlog.make_filtering_bound_logger(level),
        logger_factory=structlog.PrintLoggerFactory(),
        cache_logger_on_first_use=True,
    )
