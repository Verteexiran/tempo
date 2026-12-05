# Backend rules (folder `backend/`)

Stack: Python 3.13 (min 3.12), FastAPI, Pydantic v2 + pydantic-settings, SQLAlchemy 2.x (async) + asyncpg,
Alembic, PostgreSQL 16, Redis 7, structlog, PyJWT, httpx, pytest (+pytest-asyncio, fakeredis), ruff, mypy --strict.

## Layout (layered, dependency direction: api -> services -> repositories -> models)
```
backend/
  pyproject.toml  .env.example  Dockerfile  alembic.ini
  alembic/  (env.py async, versions/)
  app/
    main.py                # create_app() factory only
    core/                  # config, logging, errors, security, redis, middleware, clock
    db/                    # base, session, mixins
    models/                # SQLAlchemy models (one file per aggregate)
    schemas/               # Pydantic request/response DTOs (never return ORM objects)
    repositories/          # DB access only, no business rules
    services/              # business rules, no FastAPI imports, no HTTP concepts
    providers/             # external adapters behind Protocols (sms, push, storage, ai)
    api/
      deps.py              # FastAPI dependencies (auth, db, consent gates)
      v1/router.py  v1/endpoints/<module>.py
  tests/                   # mirrors app/ ; unit/ and api/ ; factories in tests/factories
```

## Hard rules
- Routers are thin: parse -> call a service -> return a schema. No SQL and no business logic in routers.
- Services take their dependencies via constructor/params (Protocols for providers) so they can be tested with fakes.
- All timestamps are timezone-aware UTC (`datetime.now(UTC)` via `core/clock.py`, never `utcnow`). IDs are UUID.
- Money/clinical/legal values are NEVER hardcoded. Clinical thresholds and formulas do not exist yet: model them as
  "unconfigured/pending" states. Never invent normal ranges.
- Every endpoint has: response_model, tags, summary, documented error responses, and an API test (happy + failure).
- Authorization is enforced in dependencies/services on the server for every protected route (ownership + consent).
- Errors use the shared problem+json envelope from `core/errors.py`. Never leak stack traces or account existence.
- Logs are structured JSON and pass through the redaction processor. Never log phone, OTP, tokens, health values.
- DB changes only through Alembic migrations (autogenerate, then review by hand). Never `create_all` outside tests.
- Async everywhere (no blocking I/O in request path). Use `httpx.AsyncClient` for outbound HTTP with timeouts.
- Typing: `mypy --strict` clean, no `Any` unless justified in a comment. Lint: `ruff check` + `ruff format`.
- Settings only through `core/config.py`. Production startup must FAIL if dev-only flags are enabled.

## Verify commands (run from `backend/`)
`.\.venv\Scripts\python -m ruff check . ; .\.venv\Scripts\python -m ruff format --check . ; .\.venv\Scripts\python -m mypy app ; .\.venv\Scripts\python -m pytest -q`
