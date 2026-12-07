from __future__ import annotations

from typing import Any

from pydantic import BaseModel


class TempoBaseModel(BaseModel):
    """Base model for TEMPO schemas with common functionality."""

    def model_dump(self, *args: Any, **kwargs: Any) -> dict[str, Any]:
        """Convert to dict, compatible with Pydantic v2."""
        return super().model_dump(*args, **kwargs)
