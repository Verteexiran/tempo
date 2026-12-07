from __future__ import annotations

import re
from typing import Final

_DIGIT_TRANSLATION: Final[dict[int, str]] = {
    ord(source): str(index)
    for digits in ("۰۱۲۳۴۵۶۷۸۹", "٠١٢٣٤٥٦٧٨٩")
    for index, source in enumerate(digits)
}
_MOBILE_LOCAL: Final[re.Pattern[str]] = re.compile(r"09\d{9}\Z")
_MOBILE_NATIONAL: Final[re.Pattern[str]] = re.compile(r"9\d{9}\Z")
_MOBILE_E164: Final[re.Pattern[str]] = re.compile(r"\+989\d{9}\Z")


def normalize_iran_mobile(raw: str) -> str | None:
    """Normalize Iranian mobile formats to E.164, rejecting unsupported characters."""
    if not isinstance(raw, str) or not raw.strip():
        return None

    normalized = raw.translate(_DIGIT_TRANSLATION).strip()
    compact = normalized.replace(" ", "").replace("-", "")

    if _MOBILE_LOCAL.fullmatch(compact):
        return f"+98{compact[1:]}"
    if _MOBILE_NATIONAL.fullmatch(compact):
        return f"+98{compact}"
    if _MOBILE_E164.fullmatch(compact):
        return compact
    if compact.startswith("0098") and _MOBILE_NATIONAL.fullmatch(compact[4:]):
        return f"+98{compact[4:]}"
    return None


def mask_phone(e164: str) -> str:
    """Mask a normalized Iranian mobile number for display."""
    if not _MOBILE_E164.fullmatch(e164):
        raise ValueError("e164 must be a normalized Iranian mobile number")
    subscriber = e164[3:]
    return f"+98{subscriber[:3]}***{subscriber[-4:]}"
