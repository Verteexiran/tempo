from __future__ import annotations

from app.core.logging import _is_iranian_mobile, _is_jwt, _redact_value


def test_redacts_sensitive_keys_and_patterns() -> None:
    for key in (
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
    ):
        assert _redact_value(key, "private") == "[REDACTED]"
    assert _is_iranian_mobile("09123456789")
    assert _is_iranian_mobile("۰۹۱۲۳۴۵۶۷۸۹")
    assert _is_iranian_mobile("+989123456789")
    assert _is_iranian_mobile("00989123456789")
    assert not _is_iranian_mobile("0912345678")
    assert _is_jwt("header.payload.signature")
    assert not _is_jwt("one.segment")
    assert _redact_value("phone", "09123456789") == "[REDACTED]"


def test_redacts_nested_mappings_and_lists() -> None:
    data = {
        "profile": {
            "phone": "09123456789",
            "notes": ["normal", "header.payload.signature"],
            "measurements": [{"glucose": 95}, {"value": 72}],
        },
        "text": "+989123456789",
    }
    result = _redact_value("", data)
    assert result["profile"]["phone"] == "[REDACTED]"
    assert result["profile"]["notes"] == ["normal", "[REDACTED]"]
    assert result["profile"]["measurements"] == [
        {"glucose": "[REDACTED]"},
        {"value": "[REDACTED]"},
    ]
    assert result["text"] == "[REDACTED]"
    assert _redact_value("name", "Tempo") == "Tempo"
