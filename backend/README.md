TEMPO API - Backend README

This is the backend service for the TEMPO personal-health Android application.

## First-time Setup (Windows PowerShell)

```powershell
# 1. Create a virtual environment
python -m venv .venv

# 2. Activate the virtual environment
.\.venv\Scripts\Activate.ps1

# 3. Upgrade pip
.\.venv\Scripts\python -m pip install -q --upgrade pip

# 4. Install the package in development mode with dev dependencies
.\.venv\Scripts\python -m pip install -q -e ".[dev]"

# 5. Install the package in production mode
.\.venv\Scripts\python -m pip install -q .
```

## Running the Development Server

```powershell
# From the repository root, copy .env.example to .env and configure it
.\scripts\backend-run.ps1
```

The API will be available at http://127.0.0.1:8000
The liveness endpoint is at http://127.0.0.1:8000/api/v1/health/live
The readiness endpoint is at http://127.0.0.1:8000/api/v1/health/ready

## PostgreSQL and Redis

From the repository root, copy `.env.example` to `.env`, then run:

```powershell
.\scripts\dev-up.ps1
```

This starts PostgreSQL and Redis and waits for both health checks. To run the API
in Docker instead, use `docker compose --profile api up -d --build`.
Stop the services with `.\scripts\dev-down.ps1`.

## Running Checks

```powershell
# From the repository root
.\scripts\backend-verify.ps1
```

Or, from `backend/`, run the checks individually:

```powershell
.\.venv\Scripts\python -m ruff check .
.\.venv\Scripts\python -m ruff format --check .
.\.venv\Scripts\python -m mypy app
.\.venv\Scripts\python -m pytest -q
```

## Database Migrations

Start PostgreSQL with `.\scripts\dev-up.ps1` from the repository root, then
apply reviewed Alembic migrations from `backend/`:

```powershell
.\.venv\Scripts\python -m alembic upgrade head
```

Schema changes must be made through Alembic. Do not use `create_all` outside
isolated tests.

## OpenAPI

From `backend/`, regenerate and validate the checked-in contract:

```powershell
.\.venv\Scripts\python scripts\export_openapi.py
.\.venv\Scripts\python -m pytest tests\api\test_openapi_contract.py -q
```

The export is deterministic and writes the repository-root
`docs/api/openapi.json`.
Contract conventions and screen/action mappings are in
[`docs/api/README.md`](../docs/api/README.md).

## Environment Configuration

Configure the repository-root `.env` from `.env.example`. The backend reads
`TEMPO_`-prefixed settings; the plain database and Redis URLs are for local
tooling and Compose configuration. Never commit real secrets.

## Project Structure

```
backend/
  pyproject.toml       # project config, deps, tooling
  app/
    __init__.py        # package root
    core/              # config, logging, errors, security, redis, middleware, clock
      config.py        # pydantic-settings Settings with production guards
      clock.py         # utc_now() - timezone-aware UTC datetime
    db/                # SQLAlchemy base, async session dependency, timestamp/UUID/soft-delete mixins
    models/            # User, audit, consent, profile and measurement records
    schemas/           # Pydantic request/response DTOs (v2)
    repositories/      # DB access only, no business rules
    services/          # business rules, no FastAPI imports
    domain/health/     # pure Python measurement rules and unit conversions
    providers/         # external adapters behind Protocols (sms, push, ai)
    main.py            # create_app() factory only
    asgi.py            # app = create_app() for deployment
    api/               # FastAPI router inclusion
      v1/
        router.py      # prefix="/api/v1", tags=["v1"]
        endpoints/
          health.py    # readiness, measurement freshness and timeline
          measurements.py # consent-gated measurement endpoints
  alembic/             # Async migrations; upgrade target is Base.metadata
  tests/               # unit and API tests; PostgreSQL test DB + fakeredis fixtures
    api/
      test_health.py   # liveness/readiness dependency checks
    unit/
      test_config.py   # production guard raises for dev flags
  README.md            # this file
```

## Development Notes

- Async everywhere - use async SQLAlchemy + asyncpg, async httpx, async Redis
- All timestamps are timezone-aware UTC via core/clock.py, never utcnow()
- IDs are UUID format
- Apply schema changes with Alembic; do not use create_all outside isolated tests
- Audit metadata is allow-listed and log output is redacted before rendering
- Measurements preserve source, observed/received time, timezone offset,
  quality, entry method, provenance, and correction history
- Freshness thresholds are configured per metric; unconfigured thresholds are
  not inferred
- Money/clinical/legal values are NEVER hardcoded
- Authorization enforced server-side for every protected route
- Errors use the shared problem+json envelope from core/errors.py
- Logs are structured JSON and pass through the redaction processor
