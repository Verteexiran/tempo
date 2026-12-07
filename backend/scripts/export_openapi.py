#!/usr/bin/env python3
"""Export the backend OpenAPI schema as stable, sorted JSON."""

from __future__ import annotations

import json
from pathlib import Path

from fastapi import FastAPI

from app.core.config import Settings
from app.main import create_app

REPOSITORY_ROOT = Path(__file__).resolve().parents[2]
OUTPUT_PATH = REPOSITORY_ROOT / "docs" / "api" / "openapi.json"


def sort_dict(value: object) -> object:
    if isinstance(value, dict):
        return {key: sort_dict(item) for key, item in sorted(value.items())}
    if isinstance(value, list):
        return [sort_dict(item) for item in value]
    return value


def build_openapi_schema() -> dict[str, object]:
    settings = Settings(
        APP_ENV="test",
        DATABASE_URL="postgresql+asyncpg://localhost/tempo_openapi",
        JWT_SECRET="openapi-contract-test",  # noqa: S106 - non-secret contract-test setting
        PHONE_HASH_PEPPER="openapi-contract-test",
        DATA_ENCRYPTION_KEY="MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=",
    )
    app: FastAPI = create_app(settings)
    schema = app.openapi()
    sorted_schema = sort_dict(schema)
    if not isinstance(sorted_schema, dict):
        raise TypeError("OpenAPI schema must be a JSON object")
    return sorted_schema


def export_openapi(output_path: Path = OUTPUT_PATH) -> None:
    schema = build_openapi_schema()
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(
        json.dumps(schema, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    print(f"OpenAPI schema exported to {output_path}")


if __name__ == "__main__":
    export_openapi()
