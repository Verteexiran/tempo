"""Iranian phone normalization tests for P1-04.

Covers Persian/Arabic-Indic digits, various formats, and invalid inputs.
"""

from __future__ import annotations

import pytest

from app.core.phone import mask_phone, normalize_iran_mobile

# ---- normalize_iran_mobile ----


@pytest.mark.parametrize(
    "raw, expected_e164",
    [
        # --- Standard Western format ---
        ("09123456789", "+989123456789"),
        ("9123456789", "+989123456789"),
        ("+989123456789", "+989123456789"),
        ("00989123456789", "+989123456789"),
        ("+98 912 345 6789", "+989123456789"),
        ("0098-912-345-6789", "+989123456789"),
        # --- With dashes ---
        ("0912-345-6789", "+989123456789"),
        ("0912 345 6789", "+989123456789"),
        ("09 12 345 6789", "+989123456789"),
        ("0912-3456-789", "+989123456789"),
        # --- With spaces ---
        ("0912 3456789", "+989123456789"),
        ("09123456789", "+989123456789"),
        # --- With Persian digits ---
        ("۰۹۱۲۳۴۵۶۷۸۹", "+989123456789"),
        # --- With Arabic-Indic digits ---
        ("٠٩١٢٣٤٥٦٧٨٩", "+989123456789"),
        ("۰۹۱۲-۳۴۵-۶۷۸۹", "+989123456789"),
        ("٠٩١٢ ٣٤٥ ٦٧٨٩", "+989123456789"),
        # --- With both dash and space ---
        ("0912-345 6789", "+989123456789"),
    ],
)
def test_normalize_valid(raw: str, expected_e164: str) -> None:
    """Valid phones should normalize to E.164."""
    result = normalize_iran_mobile(raw)
    assert result == expected_e164, f"{raw!r} => {result!r}, expected {expected_e164!r}"


@pytest.mark.parametrize(
    "raw",
    [
        # --- Too short ---
        "0912345678",
        "091234567890",
        # --- Too long (12 digits after 98) ---
        "0912345678901",
        # --- Invalid characters ---
        "0912345678a",
        "0912 345 6789 ext123",
        "0912-345-6789 x",
        # --- Empty / None ---
        "",
        "   ",
        # --- Leading + but invalid ---
        "+9123456789",
        # --- Country code 99 (not Iran) ---
        "+919123456789",
        # --- Just digits without mobile prefix ---
        "1234567890",
        "8123456789",
        "00981234567890",
        "+9809123456789",
        "0912.345.6789",
        "(0912)3456789",
        "0098",
        "++989123456789",
    ],
)
def test_normalize_invalid(raw: str) -> None:
    """Invalid phones should return None."""
    result = normalize_iran_mobile(raw)
    assert result is None, f"{raw!r} => {result!r}, expected None"


# ---- mask_phone ----


@pytest.mark.parametrize(
    "e164, expected_masked",
    [
        ("+989123456789", "+98912***6789"),
        ("+989124564567", "+98912***4567"),
        ("+989120000000", "+98912***0000"),
        ("+989998887777", "+98999***7777"),
    ],
)
def test_mask_phone(e164: str, expected_masked: str) -> None:
    """Masked phone should match the expected pattern."""
    result = mask_phone(e164)
    assert result == expected_masked, f"{e164!r} masked => {result!r}, expected {expected_masked!r}"


def test_mask_phone_rejects_unnormalized_input() -> None:
    with pytest.raises(ValueError, match="normalized Iranian mobile"):
        mask_phone("09123456789")
