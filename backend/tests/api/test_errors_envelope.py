"""API tests for problem+json error envelope, validation mapping, and request-id propagation."""

from __future__ import annotations

import json

import httpx
import pytest
from fastapi import FastAPI, HTTPException
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.core.errors import (
    AppError,
    ConflictError,
    NotFoundError,
    app_error_handler,
    get_request_id,
    http_exception_handler,
    problem_response,
    unhandled_exception_handler,
    validation_exception_handler,
)
from app.core.middleware import RequestIdMiddleware


class ItemIn(BaseModel):
    name: str = Field(min_length=1)


def _make_app() -> FastAPI:
    app = FastAPI()

    app.add_middleware(RequestIdMiddleware)
    app.add_exception_handler(Exception, unhandled_exception_handler)
    app.add_exception_handler(RequestValidationError, validation_exception_handler)
    app.add_exception_handler(StarletteHTTPException, http_exception_handler)
    app.add_exception_handler(AppError, app_error_handler)

    @app.post("/items")
    async def create_item(item: ItemIn) -> dict[str, str]:
        return {"status": "ok"}

    @app.get("/raise-unhandled")
    async def raise_unhandled() -> None:
        raise RuntimeError("boom")

    @app.get("/raise-app-error")
    async def raise_app_error() -> None:
        raise NotFoundError("profile")

    @app.get("/raise-http-error")
    async def raise_http_error() -> None:
        raise HTTPException(status_code=403, detail="private internal detail")

    @app.get("/raise-conflict")
    async def raise_conflict() -> None:
        raise ConflictError("request conflicts", code="idempotency.key_reuse")

    @app.get("/echo-request-id")
    async def echo_request_id() -> JSONResponse:
        return problem_response(
            status=404,
            code="test.not_found",
            title="Test",
            detail="test",
            request_id=get_request_id(),
        )

    return app


@pytest.fixture
def error_app() -> FastAPI:
    return _make_app()


@pytest.mark.asyncio
async def test_problem_envelope_shape() -> None:
    body = problem_response(
        status=404,
        code="test.not_found",
        title="Not Found",
        detail="not found",
    )
    decoded = json.loads(body.body)
    assert decoded["type"] == "https://api.tempo.ir/problems/test.not_found"
    assert decoded["title"] == "Not Found"
    assert decoded["status"] == 404
    assert decoded["code"] == "test.not_found"
    assert decoded["detail"] == "not found"
    assert "request_id" in decoded


@pytest.mark.asyncio
async def test_request_id_propagation(error_app: FastAPI) -> None:
    transport = httpx.ASGITransport(app=error_app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        rid = "11111111-1111-1111-1111-111111111111"
        response = await client.get("/echo-request-id", headers={"X-Request-ID": rid})
        assert response.status_code == 404
        assert response.headers["X-Request-ID"] == rid
        body = response.json()
        assert body["request_id"] == rid


@pytest.mark.asyncio
async def test_request_id_generated_when_missing(error_app: FastAPI) -> None:
    transport = httpx.ASGITransport(app=error_app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/echo-request-id")
        assert response.status_code == 404
        rid = response.headers["X-Request-ID"]
        body = response.json()
        assert body["request_id"] == rid


@pytest.mark.asyncio
async def test_validation_envelope(error_app: FastAPI) -> None:
    transport = httpx.ASGITransport(app=error_app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.post("/items", json={"name": ""})
    assert response.status_code == 422
    body = response.json()
    assert body["code"] == "validation.invalid_request"
    assert "errors" in body
    assert "request_id" in body
    assert any(err["field"] == "name" for err in body["errors"])


@pytest.mark.asyncio
async def test_validation_envelope_no_secret_echo(error_app: FastAPI) -> None:
    transport = httpx.ASGITransport(app=error_app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.post("/items", json={"name": "", "password": "secret123"})
    assert response.status_code == 422
    text = response.text
    assert "secret123" not in text


@pytest.mark.asyncio
async def test_unhandled_error_returns_generic_500(error_app: FastAPI) -> None:
    transport = httpx.ASGITransport(app=error_app, raise_app_exceptions=False)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/raise-unhandled")
    assert response.status_code == 500
    body = response.json()
    assert body["code"] == "internal.server_error"
    assert body["title"] == "Internal server error"
    assert "boom" not in body["detail"]
    assert "request_id" in body


@pytest.mark.asyncio
async def test_app_error_handler_returns_problem_json(error_app: FastAPI) -> None:
    transport = httpx.ASGITransport(app=error_app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/raise-app-error")
    assert response.status_code == 404
    assert response.headers["content-type"].startswith("application/problem+json")
    assert response.json()["errors"] == []


@pytest.mark.asyncio
async def test_http_exception_handler_does_not_echo_detail(error_app: FastAPI) -> None:
    transport = httpx.ASGITransport(app=error_app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/raise-http-error")
    assert response.status_code == 403
    assert response.json()["code"] == "http.403"
    assert response.json()["detail"] != "private internal detail"


@pytest.mark.asyncio
async def test_app_error_preserves_stable_code(error_app: FastAPI) -> None:
    transport = httpx.ASGITransport(app=error_app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/raise-conflict")
    assert response.status_code == 409
    assert response.json()["code"] == "idempotency.key_reuse"
