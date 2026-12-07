"""Deterministic source preference without discarding measurement records."""

from __future__ import annotations

from dataclasses import dataclass

from .enums import SourceType


@dataclass(frozen=True)
class SourcePrecedence:
    ordered_sources: tuple[SourceType, ...] = (
        SourceType.device,
        SourceType.health_platform,
        SourceType.phone_sensor,
        SourceType.import_,
        SourceType.manual,
    )

    def __post_init__(self) -> None:
        if len(set(self.ordered_sources)) != len(self.ordered_sources):
            raise ValueError("Source precedence cannot contain duplicates")

    def rank(self, source: SourceType) -> int:
        try:
            return self.ordered_sources.index(source)
        except ValueError:
            return len(self.ordered_sources)


DEFAULT_SOURCE_PRECEDENCE = SourcePrecedence()


def resolve_conflict[T](
    candidates: list[tuple[T, SourceType]],
    precedence: SourcePrecedence = DEFAULT_SOURCE_PRECEDENCE,
) -> list[tuple[T, SourceType, bool]]:
    """Return all candidates, marking exactly one as preferred.

    Equal-priority candidates retain their input order, allowing callers to put
    an existing preferred record first and avoid preference churn on replay.
    """
    if not candidates:
        return []

    preferred_index = min(
        range(len(candidates)),
        key=lambda index: precedence.rank(SourceType(candidates[index][1])),
    )
    return [
        (record, SourceType(source), index == preferred_index)
        for index, (record, source) in enumerate(candidates)
    ]
