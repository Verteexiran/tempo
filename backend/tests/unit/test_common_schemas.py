"""Unit tests for common schemas: AsyncStatus, Page, PageParams, OperationResult."""

from __future__ import annotations

import pydantic
import pytest

from app.schemas.common import AsyncStatus, OperationResult, Page, PageParams


def test_async_status_values() -> None:
    assert AsyncStatus.pending == "pending"
    assert AsyncStatus.processing == "processing"
    assert AsyncStatus.succeeded == "succeeded"
    assert AsyncStatus.failed == "failed"
    assert AsyncStatus.retryable == "retryable"
    assert AsyncStatus.cancelled == "cancelled"
    assert AsyncStatus.partial == "partial"


def test_async_status_is_str_enum() -> None:
    assert str(AsyncStatus.succeeded) == "succeeded"
    assert AsyncStatus("partial") == AsyncStatus.partial


def test_page_defaults() -> None:
    page = Page(items=[1, 2, 3])
    assert page.items == [1, 2, 3]
    assert page.next_cursor is None


def test_page_next_cursor() -> None:
    page = Page(items=[1], next_cursor="abc123")
    assert page.next_cursor == "abc123"


def test_page_generic() -> None:
    page: Page[str] = Page(items=["a", "b"])
    assert page.items == ["a", "b"]


def test_page_params_defaults() -> None:
    params = PageParams()
    assert params.limit == 20
    assert params.cursor is None


def test_page_params_custom() -> None:
    params = PageParams(limit=50, cursor="cursor-1")
    assert params.limit == 50
    assert params.cursor == "cursor-1"


def test_page_params_limit_min() -> None:
    with pytest.raises(pydantic.ValidationError):
        PageParams(limit=0)


def test_page_params_limit_max() -> None:
    with pytest.raises(pydantic.ValidationError):
        PageParams(limit=101)


def test_page_params_limit_boundary_valid() -> None:
    assert PageParams(limit=1).limit == 1
    assert PageParams(limit=100).limit == 100


def test_operation_result() -> None:
    result = OperationResult(
        status=AsyncStatus.succeeded,
        operation_id="op-123",
    )
    assert result.status == AsyncStatus.succeeded
    assert result.operation_id == "op-123"
    assert result.retry_after_seconds is None
    assert result.error_code is None


def test_operation_result_retryable() -> None:
    result = OperationResult(
        status=AsyncStatus.retryable,
        operation_id="op-456",
        retry_after_seconds=30,
        error_code="rate_limited",
    )
    assert result.retry_after_seconds == 30
    assert result.error_code == "rate_limited"
