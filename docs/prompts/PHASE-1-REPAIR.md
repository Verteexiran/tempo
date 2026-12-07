# Phase 1 - Repair pack (6 prompts)

Why: the full check found that P1-02..P1-13 were built but never verified or committed, plus scratch files, migration drift,
two live-API bugs, and coverage 69% (gate is 80%). Run these IN ORDER, each in a NEW Cline task (Plan mode, then Act).
Do NOT push until the final gate (end of this file) says ALL GOOD.

Shared snippet (Cline uses it before alembic/uvicorn; it loads the root .env into the current terminal):
`Get-Content E:\Tempo\.env | ForEach-Object { if ($_ -match '^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$') { [Environment]::SetEnvironmentVariable($Matches[1], $Matches[2], 'Process') } }`

Local-commit command used after each prompt (commits only if checks pass, never pushes):
```powershell
Set-Location E:\Tempo; $ok = $false; try { .\scripts\backend-verify.ps1; $ok = ($LASTEXITCODE -eq 0) } catch { $ok = $false }; if ($ok) { git add -A; git commit -m "MESSAGE"; git log --oneline -3 } else { "CHECKS FAILED - NOT COMMITTED. Send me the output." }
```

---
## R0 Repository hygiene
```text
Follow .clinerules. Task P1-FIX-0 (hygiene only, no functional change).

PROBLEM: earlier tasks left scratch files in the repository. Nothing in this task may change application behavior.

1. DELETE (tracked or untracked) in the repo root: create_sp.py, fix_files.py, fix_phone.py, gen_ci.py, make_compose.py, verify_yaml.py,
   every write_*.py, mypy_out.txt, mypy_output.txt, pytest_output.txt, every ruff_*.txt, run_verify.bat, test_escape.txt, test_py.py, testfile.txt.
   DELETE backend/run_tests.bat and backend/.coverage.
   A file in the repo root has a broken name starting with `s -ExecutionPolicy`. Delete it with:
   Get-ChildItem -Force E:\Tempo | Where-Object { $_.Name -like 's -ExecutionPolicy*' } | Remove-Item -Force
   Before deleting any generator script (write_*.py, gen_ci.py, make_compose.py), confirm the file it generated still exists
   (README.md, .gitignore, .editorconfig, .gitattributes, docs/*, .github/workflows/*, docker-compose.yml). Never delete the generated files.
2. backend/docs/ must not exist (docs live in E:\Tempo\docs). If it duplicates docs/api/, delete it; otherwise move its files into docs/api/ and delete the folder.
3. Move backend/app/middleware/request_logging.py to backend/app/core/request_logging.py, fix every import (app and tests), delete backend/app/middleware/.
4. Update .gitignore: add `.coverage`, `htmlcov/`, `coverage.xml`, `*.log`, `/*.txt`, `/*.bat`, `/fix_*.py`, `/write_*.py`.
5. This prompt explicitly authorizes creating ONE new rules file: .clinerules/05-hygiene.md with exactly this content:
   # Hygiene rules
   - Never create helper or scratch scripts (*.py, *.bat, *.cmd) or output dumps (*.txt, *.log) inside the repository.
   - Write files with the editor/file tools. Never generate a python script whose job is to write other files.
   - If you need command output for debugging, redirect it to $env:TEMP, never into the repo.
   - Run only simple single commands. Never start nested shells (no `powershell -ExecutionPolicy ...` inside a command).
   - One module per concern: search before creating a file; never duplicate a module (for example middleware lives only in app/core).
   - Delete dead code: a module that nothing imports and no test covers must be removed.
   - Before finishing run `git status --short` and list any unexpected file in your report.
6. Run backend verify commands from 02-backend.md and fix anything broken by the moves.
ACCEPTANCE: ruff, format, mypy, pytest pass; `git status --short` shows only intended changes (no *.txt/*.bat/fix_*/write_* files at the repo root).
```
Then run the local-commit command with MESSAGE = `chore: phase 1 backend P1-02..P1-13 (unverified) and repository hygiene`

---
## R1 Migration drift and OpenAPI completeness
```text
Follow .clinerules. Task P1-FIX-1.

PROBLEM A: `alembic check` fails: the SQLAlchemy models differ from the migrations (up/down/up works, but models are ahead of migrations).
PROBLEM B: GET /api/v1/health/live is missing from docs/api/openapi.json (it is hidden from the schema).

A. In backend/ (after running the shared snippet from docs/prompts/PHASE-1-REPAIR.md to load the root .env):
   1. Run `.\.venv\Scripts\python -m alembic check` and READ the listed differences. Put the list in your report.
   2. Create exactly ONE new revision: `.\.venv\Scripts\python -m alembic revision --autogenerate -m "sync models with migrations"`.
      Review it by hand: enum types (create AND drop in downgrade), indexes, unique constraints, server defaults, nullable flags.
      downgrade() must exactly undo upgrade().
   3. Run in order, all must succeed: alembic upgrade head, alembic downgrade base, alembic upgrade head, alembic check (must report no new operations).
   4. Add tests/unit/test_migrations.py using the TEST database: upgrade -> downgrade -> upgrade, then assert no drift with
      `alembic.autogenerate.compare_metadata` (empty diff). The test must not touch the dev database.
B. Make /api/v1/health/live part of the OpenAPI schema: summary, tag "health", operationId, response model {"status": "ok"}.
   Regenerate docs/api/openapi.json with scripts/export_openapi.py. The OpenAPI contract test must pass.
REPORT: the ordered list of alembic revisions and the paste of the final `alembic check` output.
```
Then the local-commit command with MESSAGE = `fix(backend): migration drift and openapi health live`

---
## R2 Live API defects (readiness 503, OTP verify 401)
```text
Follow .clinerules. Task P1-FIX-2.

PROBLEM: a live run of the real API (docker Postgres + Redis running) found two defects that the unit tests did not catch:
1. GET /api/v1/health/ready returns 503 although the same DATABASE_URL and REDIS_URL work for alembic.
2. POST /api/v1/auth/otp/verify returns 401 for the correct dev-fixture code after a successful POST /auth/otp/request for a new valid phone
   (env: APP_ENV=development, SMS_PROVIDER=mock, DEV_OTP_FIXTURE_ENABLED=true, DEV_OTP_FIXTURE_CODE=123456). A wrong code correctly returns 4xx.

STEPS:
a) Reproduce with the repo script: `powershell -NoProfile -ExecutionPolicy Bypass -File E:\Tempo\scripts\check-backend-full.ps1 -SmokeOnly`
   It starts the API on port 8000, runs the live checks, prints the API server log on failure, and stops the server. Read ALL of its output.
b) Find the real root cause in the code and show the evidence (log line / exception). Do not guess. Suspects: readiness using the wrong settings, engine or redis client;
   settings cached before the environment is applied; the fixture honoured only when APP_ENV=="test"; OTP stored under a different key format than the one verified;
   exceptions swallowed and mapped to 401/503 without logging.
c) Fix the root cause in application code. A failing readiness check must log the failing dependency name (never secrets) and return the problem+json body listing dependency names.
d) Add regression tests in tests/api/:
   - readiness: 200 with test DB + fakeredis; 503 naming "database" or "redis" when that dependency is down.
   - test_qa_auth_full_flow: request OTP (signup) -> verify with the dev fixture code -> access + refresh tokens -> user created with onboarding_state "not_started"
     -> GET /auth/sessions 200 -> logout -> the same access token now gets 401.
e) Re-run the SmokeOnly command. EVERY line must be PASS. Paste the final output in your report.
Change nothing unrelated.
```
Then the local-commit command with MESSAGE = `fix(backend): readiness check and dev otp fixture flow`

---
## R3 Tests for the auth stack (otp, tokens, sms providers, auth endpoints)
```text
Follow .clinerules. Task P1-FIX-3 (tests only; change application code only if a test exposes a real bug, and say so in the report).

READ: docs/registry/qa-cases.json (all QA-AUTH-* cases), docs/spec/screens/A-03.md and A-04.md.
COVERAGE TARGETS (measure with `.\.venv\Scripts\python -m pytest -q --cov=app --cov-report=term`): services/otp_service.py >= 90%, services/token_service.py >= 90%,
services/auth.py >= 85%, api/v1/endpoints/auth.py >= 90%, providers/sms/mock.py and kavenegar.py >= 90%, api/deps.py (auth parts) >= 85%.
Use test files named test_otp_service.py, test_token_service.py, test_sms_providers.py, test_auth_api.py. Use fakeredis, the test database and a fake clock (patch app.core.clock.utc_now).
Use a JWT test secret of at least 32 bytes so the InsecureKeyLengthWarning disappears.

TESTS TO WRITE (name them test_qa_auth_<scenario> when a QA-AUTH case matches):
- OTP: request ok; resend cooldown; per-phone and per-IP rate limit; verify ok; wrong code; attempts exhausted then locked; expired code; replay of a used code;
  dev fixture accepted only when enabled and rejected when disabled; identical outcome for existing and new numbers; SMS provider failure is recoverable and does not burn the cooldown wrongly;
  no phone/code/api key in captured logs.
- Kavenegar (httpx.MockTransport): success, provider rejects, network error then one retry then unavailable, timeout, request contains receptor/token/template and never logs them.
- Tokens: issue; verify; expired; tampered; wrong typ; alg none rejected; revoked session; refresh rotation; refresh reuse revokes the whole family and audits; concurrent refresh (second fails); device mismatch.
- Auth API: signup flow; returning-user login; wrong/expired/replayed code; 429 with Retry-After; refresh; logout; logout-all; list sessions; revoking another user's session returns 404;
  responses never reveal whether a number exists before OTP verification; Idempotency-Key on otp/request.
ACCEPTANCE: backend verify passes; the coverage targets above are met; paste the per-module coverage numbers in your report.
```
Then the local-commit command with MESSAGE = `test(backend): auth stack coverage`

---
## R4 Tests for consent, authorization and dead code
```text
Follow .clinerules. Task P1-FIX-4 (tests only; change application code only if a test exposes a real bug, and say so).

READ: docs/spec/screens/A-05.md, P-04.md, AI-03.md, F-05.md, docs/registry/qa-cases.json (QA-PRV-*, QA-SEC-* if present).
1. Dead code: app/core/security.py shows 0% coverage. If nothing imports it, delete it (and its tests). If it is used, test it. Do the same check for any other 0% module
   except app/asgi.py (exclude asgi.py in pyproject coverage `omit`).
2. COVERAGE TARGETS: services/consent_service.py >= 90%, api/v1/endpoints/consent.py >= 90%, api/deps.py >= 90%, core/permissions.py >= 90%.
   Test files: test_consent_service.py, test_consent_api.py, test_permissions.py, test_authorization_deps.py.
3. TESTS: independent grant/deny per consent type; versioning (a new document version gives state needs_reconsent); revoke triggers every registered subscriber exactly once;
   append-only (no update/delete API on the repository); required account_terms rule; idempotent batch; failure leaves no partial writes;
   consent gating (no token 401; revoked consent 403 `consent.required` immediately; another user's resource 404; soft-deleted user blocked);
   a test that enumerates every registered /api/v1 route and fails if a non-public route lacks an auth dependency (public allow-list: health, otp request/verify, refresh).
ACCEPTANCE: backend verify passes; targets met; paste the coverage numbers in your report.
```
Then the local-commit command with MESSAGE = `test(backend): consent and authorization coverage`

---
## R5 Tests for profile, onboarding, health data and infrastructure
```text
Follow .clinerules. Task P1-FIX-5 (tests only; change application code only if a test exposes a real bug, and say so).

READ: docs/spec/screens/A-06.md, A-07.md, A-10.md, A-11.md, P-01.md, P-02.md, H-06.md, S-04.md, S-08.md, S-09.md, S-10.md.
COVERAGE TARGETS: api/v1/endpoints/profile.py >= 90%, schemas/profile.py >= 90%, services/freshness_service.py >= 90%, repositories/measurement_repository.py >= 85%,
api/v1/endpoints/measurements.py >= 85%, services/measurement_service.py >= 90%, core/idempotency.py >= 85%, db/session.py >= 80%, core/redis.py >= 80%, main.py >= 80%.
OVERALL TOTAL must be >= 85%.
Test files: test_profile_api.py, test_baseline_validation.py, test_onboarding_state.py, test_freshness.py, test_measurement_repository.py, test_measurements_api.py (extend), test_idempotency_api.py (extend).
TESTS: profile and baseline save/skip; every invalid value per field (0, negative, future birth date, out-of-bounds height/weight); omitted stays NULL and never 0; illegal onboarding transition rejected;
onboarding complete works with no profile data and no device; other users cannot read these (404); freshness fresh/stale/missing/unconfigured; measurement batch with duplicates and invalid items (partial);
correction chain; soft delete is audited; consent revoked gives 403; pagination cursors; idempotency replay and key-reuse mismatch; app lifespan startup/shutdown.
ACCEPTANCE: backend verify passes; targets met; paste the final TOTAL coverage and per-module numbers in your report.
```
Then the local-commit command with MESSAGE = `test(backend): profile, onboarding, health data and infrastructure coverage`

---
## FINAL GATE (this is the only step that pushes)
```powershell
Set-Location E:\Tempo; powershell -NoProfile -ExecutionPolicy Bypass -File E:\Tempo\scripts\check-backend-full.ps1; if ($LASTEXITCODE -eq 0) { git add -A; git commit -m "chore: phase 1 verified"; git push; git status -sb } else { "NOT OK - NOT PUSHED. Send me the output." }
```
