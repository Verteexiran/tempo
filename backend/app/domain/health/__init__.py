# TEMPO Health Measurement Domain
"""Pure Python enums, UnitCatalog, SourcePrecedence, and dedupe.

No FastAPI or SQLAlchemy imports. This package can be imported and tested independently.
"""

from .dedupe import dedupe_key
from .enums import EntryMethod, Freshness, MetricQuality, MetricType, Quality, SourceType
from .source_precedence import SourcePrecedence, resolve_conflict
from .unit_catalog import UnitCatalog

__all__ = [
    "EntryMethod",
    "Freshness",
    "MetricQuality",
    "MetricType",
    "Quality",
    "SourcePrecedence",
    "SourceType",
    "UnitCatalog",
    "dedupe_key",
    "resolve_conflict",
]
