# Phase 0 - Bootstrap (4 prompts)

How to use: open VS Code in `E:\Tempo`, start a NEW Cline task for each prompt, paste ONLY the prompt block.
When Cline finishes, run the "Verify and push" command for that prompt. Do not skip order.

---
## P0-01 Repository scaffold and docs index
```text
Follow .clinerules. Task P0-01.

READ: docs/spec/00-global.md, docs/design/design-language.md, docs/registry/screens.json (names only).

CREATE exactly these files/folders (do not modify anything under docs/source, docs/spec, docs/registry, docs/design, .clinerules):
1. README.md - project overview (TEMPO / تمپو, Persian-only Android health app), monorepo layout (backend/, mobile/, docs/, scripts/, .github/),
   how docs are organized, how to run (placeholders "see backend/README.md" and "see mobile/README.md").
2. .gitignore - Python (.venv, __pycache__, .pytest_cache, .mypy_cache, .ruff_cache, coverage), Node (node_modules, .expo, dist),
   Android generated (mobile/android, mobile/ios), env files (.env, .env.*, but NOT .env.example), IDE (.vscode except extensions.json, .idea), OS files, *.log.
3. .gitattributes - `* text=auto eol=lf`; binary rules for ttf, png, jpg, zip.
4. .editorconfig - utf-8, lf, 4 spaces for py, 2 spaces for ts/tsx/json/md/yml.
5. docs/README.md - index linking: spec, registry, design, prompts, adr, ROADMAP, TODO, OPEN_QUESTIONS.
6. docs/ROADMAP.md - phases: 0 Bootstrap, 1 Backend foundation, 2 Mobile foundation, 3 Onboarding (A-00..A-11), 4 Home & notifications (H),
   5 Health & medical record (S), 6 Reports/documents, 7 Devices & Health Connect (DVC), 8 Assistant (AI), 9 Family (F),
   10 Profile/security/settings (P), 11 SOS preview + hardening, 12 Regression & release. Each with its screen IDs.
7. docs/TODO.md and docs/OPEN_QUESTIONS.md - each with a title and an empty table (ID | Date | Item | Owner | Status).
8. docs/adr/0001-technology-stack.md - ADR (Context, Decision, Consequences) recording: monorepo; FastAPI+PostgreSQL+Redis; Expo dev builds + TypeScript;
   Android only v1; Persian-only RTL + Jalali; Health Connect first, phone sensors second, manual entry third, BLE later; Kavenegar behind an SmsProvider interface;
   local AI behind a LocalInferenceRuntime interface with mock runtime; distribution via Google Play, Bazaar, Myket.
9. docs/adr/0002-source-of-truth-and-gated-features.md - ADR recording the order of authority and the gated features (SORA, SOS, plans, clinical formulas).
10. backend/.gitkeep, mobile/.gitkeep, scripts/.gitkeep, .github/.gitkeep
11. .vscode/extensions.json recommending: ms-python.python, charliermarsh.ruff, esbenp.prettier-vscode, dbaeumer.vscode-eslint, saoudrizwan.claude-dev.

DO NOT create any code. DO NOT run any command except listing the tree at the end.
ACCEPTANCE: all files exist; markdown links in docs/README.md resolve; ADRs are concise (< 60 lines each).
```
Verify and push:
```powershell
Set-Location E:\Tempo; Get-ChildItem -Recurse -File -Depth 2 | Where-Object { $_.FullName -notmatch '\\(docs\\(spec|source|registry)|\.git)\\' } | Select-Object -ExpandProperty FullName; git add -A; git commit -m "chore: repository scaffold and docs index"; git push
```

---
## P0-02 Backend scaffold (FastAPI app factory, config, tooling)
```text
Follow .clinerules (read 02-backend.md carefully). Task P0-02.

CREATE in backend/ (remove backend/.gitkeep):
1. pyproject.toml - project "tempo-api", requires-python ">=3.12", setuptools build, package = app.
   Runtime deps: fastapi, uvicorn[standard], pydantic, pydantic-settings, sqlalchemy[asyncio], asyncpg, alembic, redis, httpx, pyjwt, cryptography, structlog, python-multipart.
   Dev extra "dev": pytest, pytest-asyncio, pytest-cov, fakeredis, ruff, mypy, asgi-lifespan.
   Config: ruff (line-length 100, select E,F,I,B,UP,S,SIM,ASYNC,RUF; ignore S101 in tests), ruff format,
   mypy strict (plugins none), pytest (asyncio_mode=auto, testpaths=tests, addopts="-q --strict-markers").
2. app/__init__.py and empty package folders with __init__.py: core, db, models, schemas, repositories, services, providers, api, api/v1, api/v1/endpoints.
3. app/core/config.py - pydantic-settings `Settings`: APP_ENV (development|test|production), APP_NAME, API_V1_PREFIX="/api/v1",
   DATABASE_URL, TEST_DATABASE_URL, REDIS_URL, JWT_SECRET (SecretStr), JWT_ALGORITHM="HS256", ACCESS_TOKEN_TTL_SECONDS=900,
   REFRESH_TOKEN_TTL_SECONDS=2592000, OTP_TTL_SECONDS=120, OTP_MAX_ATTEMPTS=5, OTP_RESEND_COOLDOWN_SECONDS=60,
   PHONE_HASH_PEPPER (SecretStr), DATA_ENCRYPTION_KEY (SecretStr), DEV_OTP_FIXTURE_ENABLED=False, DEV_OTP_FIXTURE_CODE=None,
   SMS_PROVIDER ("mock"|"kavenegar"), KAVENEGAR_API_KEY (SecretStr|None), KAVENEGAR_OTP_TEMPLATE (str|None), LOG_LEVEL.
   `get_settings()` cached. A model validator that RAISES on startup if APP_ENV=production and (DEV_OTP_FIXTURE_ENABLED or SMS_PROVIDER=="mock" or secrets are default/empty).
4. app/core/clock.py - `utc_now()` returning timezone-aware UTC datetime (single place used everywhere).
5. app/main.py - `create_app(settings: Settings | None = None) -> FastAPI` factory with title/version, lifespan stub, router include at API_V1_PREFIX. Module-level `app = create_app()` is NOT allowed; create `app/asgi.py` with `app = create_app()`.
6. app/api/v1/router.py and app/api/v1/endpoints/health.py - GET /api/v1/health/live -> {"status":"ok"} (no dependencies).
7. tests/conftest.py (client fixture using httpx.AsyncClient + ASGITransport; settings override fixture for APP_ENV=test),
   tests/api/test_health.py (live endpoint), tests/unit/test_config.py (production guard raises for dev flags; defaults ok in development).
8. .env.example with every setting above, placeholder values clearly marked CHANGE_ME, no real secrets.
9. backend/README.md - how to create venv, install, run (uvicorn app.asgi:app --reload), run checks. Windows PowerShell commands only.

DO NOT add database code yet. DO NOT run commands other than the final verify commands from 02-backend.md (the venv is created by the owner; if it is missing, state that and stop after writing files).
ACCEPTANCE: ruff, mypy --strict, pytest all pass; production guard test passes.
```
First-time setup + verify and push (creates the venv, installs, checks, then pushes only if everything passes):
```powershell
Set-Location E:\Tempo\backend; if (-not (Test-Path .venv)) { python -m venv .venv }; .\.venv\Scripts\python -m pip install -q --upgrade pip; .\.venv\Scripts\python -m pip install -q -e ".[dev]"; .\.venv\Scripts\python -m ruff check .; .\.venv\Scripts\python -m ruff format --check .; .\.venv\Scripts\python -m mypy app; .\.venv\Scripts\python -m pytest -q; if ($LASTEXITCODE -eq 0) { Set-Location E:\Tempo; git add -A; git commit -m "feat(backend): fastapi scaffold, settings and tooling"; git push } else { "CHECKS FAILED - NOT PUSHED. Send me the output." }
```

---
## P0-03 Docker services, Dockerfile and dev scripts
```text
Follow .clinerules. Task P0-03.

CREATE:
1. docker-compose.yml (repo root): services
   - postgres: image postgres:16-alpine, container name tempo-postgres, env from .env (POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB=tempo),
     volume tempo-pgdata, port 127.0.0.1:5432:5432, healthcheck pg_isready, mounts ./infra/postgres/init.sql to /docker-entrypoint-initdb.d/init.sql.
   - redis: image redis:7-alpine, container name tempo-redis, `--appendonly yes`, volume tempo-redisdata, port 127.0.0.1:6379:6379, healthcheck redis-cli ping.
   - api (profile "api" so it does not start by default): build ./backend, depends_on healthy postgres+redis, env_file .env, port 127.0.0.1:8000:8000.
2. infra/postgres/init.sql - creates database tempo_test (dev database tempo is created by env).
3. backend/Dockerfile - multi-stage, python:3.13-slim, non-root user, no dev deps, `uvicorn app.asgi:app --host 0.0.0.0 --port 8000`, HEALTHCHECK on /api/v1/health/live. backend/.dockerignore.
4. .env.example at repo root for compose (POSTGRES_USER, POSTGRES_PASSWORD=CHANGE_ME, POSTGRES_DB, DATABASE_URL and TEST_DATABASE_URL in
   postgresql+asyncpg://user:pass@localhost:5432/<db> form, REDIS_URL). Do NOT create .env itself.
5. scripts/dev-up.ps1 (docker compose up -d postgres redis then wait until both healthy, with timeout and clear errors),
   scripts/dev-down.ps1, scripts/backend-run.ps1 (loads root .env into process env, runs uvicorn with reload),
   scripts/backend-verify.ps1 (ruff check, ruff format --check, mypy, pytest; exits non-zero on first failure).
   All scripts: PowerShell 5.1 compatible, `$ErrorActionPreference='Stop'`, start with `Set-Location (Split-Path $PSScriptRoot -Parent)`.
6. Update backend/README.md and README.md with the commands.

ACCEPTANCE: `docker compose config` is valid; scripts have no syntax errors (`powershell -NoProfile -Command "[scriptblock]::Create((Get-Content scripts/dev-up.ps1 -Raw)) | Out-Null"`).
```
Verify and push (the owner must create `.env` once; this command does it with a random password if missing):
```powershell
Set-Location E:\Tempo; if (-not (Test-Path .env)) { $pw = -join ((48..57)+(65..90)+(97..122) | Get-Random -Count 24 | ForEach-Object {[char]$_}); (Get-Content .env.example) -replace 'CHANGE_ME',$pw | Set-Content .env -Encoding ascii }; docker compose config -q; if ($LASTEXITCODE -eq 0) { .\scripts\dev-up.ps1; docker compose ps; git add -A; git commit -m "chore: docker services, dockerfile and dev scripts"; git push } else { "COMPOSE INVALID - NOT PUSHED" }
```

---
## P0-04 Continuous integration
```text
Follow .clinerules. Task P0-04.

CREATE:
1. .github/workflows/backend-ci.yml - triggers on push/PR touching backend/** or the workflow. Python 3.13, services postgres:16 and redis:7 with healthchecks,
   cache pip, install `.[dev]`, run ruff check, ruff format --check, mypy app, pytest with coverage (fail under 80).
   Env for tests uses CI-only dummy values (no secrets). Least-privilege `permissions: contents: read`. Pin actions to major versions.
2. .github/dependabot.yml - weekly updates for pip (/backend), npm (/mobile) and github-actions.
3. .github/pull_request_template.md - checklist: tests added, no secrets, Screen/Action IDs preserved, docs updated.
Do NOT create a mobile workflow yet (Phase 2 does it).
ACCEPTANCE: YAML is valid; the commands in the workflow match scripts/backend-verify.ps1.
```
Verify and push:
```powershell
Set-Location E:\Tempo; python -c "import yaml,sys; [yaml.safe_load(open(f,encoding='utf-8')) for f in ['.github/workflows/backend-ci.yml','.github/dependabot.yml']]; print('yaml ok')"; if ($LASTEXITCODE -eq 0) { git add -A; git commit -m "ci: backend workflow, dependabot and PR template"; git push } else { "YAML INVALID - NOT PUSHED (if 'No module named yaml', run: python -m pip install pyyaml)" }
```
