"""Contract checks for the checked-in OpenAPI document."""

from __future__ import annotations

import json
from pathlib import Path

from scripts.export_openapi import build_openapi_schema

SCHEMA_PATH = Path(__file__).resolve().parents[3] / "docs" / "api" / "openapi.json"
HTTP_METHODS = {"get", "post", "put", "patch", "delete", "options", "head", "trace"}


def _is_protected(path: str) -> bool:
    protected_prefixes = (
        "/api/v1/measurements",
        "/api/v1/profile",
        "/api/v1/consents",
        "/api/v1/onboarding",
        "/api/v1/health/freshness",
        "/api/v1/health/timeline",
        "/api/v1/auth/logout",
        "/api/v1/auth/sessions",
    )
    return path.startswith(protected_prefixes)


def test_exported_openapi_is_current() -> None:
    with SCHEMA_PATH.open(encoding="utf-8") as file:
        current = json.load(file)
    assert current == build_openapi_schema(), (
        "docs/api/openapi.json is out of date; run python scripts/export_openapi.py"
    )


def test_every_operation_has_summary_tag_and_operation_id() -> None:
    schema = build_openapi_schema()
    for path, path_item in schema.get("paths", {}).items():
        if not isinstance(path_item, dict):
            continue
        for method, operation in path_item.items():
            if method.lower() not in HTTP_METHODS or not isinstance(operation, dict):
                continue
            assert operation.get("summary"), f"{method.upper()} {path} has no summary"
            assert operation.get("tags"), f"{method.upper()} {path} has no tag"
            assert operation.get("operationId"), f"{method.upper()} {path} has no operationId"


def test_protected_operations_document_auth_or_consent_errors() -> None:
    schema = build_openapi_schema()
    for path, path_item in schema.get("paths", {}).items():
        if not _is_protected(path) or not isinstance(path_item, dict):
            continue
        for method, operation in path_item.items():
            if method.lower() not in HTTP_METHODS or not isinstance(operation, dict):
                continue
            responses = operation.get("responses", {})
            assert "401" in responses or "403" in responses, (
                f"Protected operation {method.upper()} {path} lacks 401/403 documentation"
            )


def test_exported_keys_are_sorted() -> None:
    with SCHEMA_PATH.open(encoding="utf-8") as file:
        schema = json.load(file)

    def keys_sorted(value: object) -> bool:
        if isinstance(value, dict):
            return list(value) == sorted(value) and all(
                keys_sorted(item) for item in value.values()
            )
        if isinstance(value, list):
            return all(keys_sorted(item) for item in value)
        return True

    assert keys_sorted(schema), "OpenAPI keys are unsorted; run python scripts/export_openapi.py"
