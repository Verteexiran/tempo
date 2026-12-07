from __future__ import annotations

from datetime import UTC, datetime


def utc_now() -> datetime:
    """Return timezone-aware UTC datetime.

    This is the single place used everywhere for timestamps to ensure
    consistency and timezone-awareness.
    """
    return datetime.now(UTC)


get_current_utc = utc_now
