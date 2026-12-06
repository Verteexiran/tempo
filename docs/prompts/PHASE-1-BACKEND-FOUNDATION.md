# Phase 1 - Backend foundation (13 prompts)

Run in order, each in a NEW Cline task. Every block ends with a command that runs all checks and pushes only if they pass.
If Docker Desktop is not running, start it first (the command starts postgres/redis for you).

---
## P1-01 Database foundation, Redis client, readiness
```text
Follow .clinerules (read 02-backend.md and 04-tempo-domain.md). Task P1-01.

READ: backend/app/core/config.py.
CREATE/CHANGE:
1. app/db/base.py: SQLAlchemy 2 `DeclarativeBase` with a naming convention for constraints/indexes.
2. app/db/mixins.py: `UUIDPrimaryKeyMixin` (uuid4), `TimestampMixin` (created_at, updated_at timezone-aware UTC, server-side + onupdate), `SoftDeleteMixin` (deleted_at nullable).
3. app/db/session.py: async engine + async_sessionmaker built from Settings (pool_pre_ping, expire_on_commit=False); `get_db` dependency that yields a session (commit/rollback handled in one place).
4. app/core/redis.py: async Redis client factory from Settings.REDIS_URL, `get_redis` dependency, graceful close in app lifespan.
5. Alembic: `alembic init -t async` equivalent files created by hand (alembic.ini, alembic/env.py async reading DATABASE_URL from Settings, script.py.mako). Target metadata = Base.metadata. Import all models in `app/models/__init__.py` (empty for now). Create the first empty baseline revision.
6. app/api/v1/endpoints/health.py: add GET /api/v1/health/ready that checks DB (SELECT 1) and Redis (PING) with 2s timeouts; 200 {"status":"ready"} or 503 problem response listing which dependency failed (names only, no connection strings).
7. tests: conftest fixtures for a real test database (TEST_DATABASE_URL): run `alembic upgrade head` once per session, wrap each test in a transaction rolled back at the end; fakeredis for Redis. Tests for mixins (timestamps UTC aware), ready endpoint success and failure (dependency override), session rollback.
Do not add any business tables yet.
ACCEPTANCE: backend-verify passes; `alembic upgrade head` and `alembic downgrade base` both work against the dev DB. Also in backend/pyproject.toml set pytest option `asyncio_default_fixture_loop_scope = "function"` so the pytest-asyncio deprecation warning disappears.
```
Verify and push:
```powershell
Set-Location E:\Tempo; .\scripts\dev-up.ps1; .\scripts\backend-verify.ps1; if ($LASTEXITCODE -eq 0) { git add -A; git commit -m "feat(backend): database, redis and readiness foundation"; git push } else { "CHECKS FAILED - NOT PUSHED. Send me the output." }
```

---
## P1-02 API conventions: errors, request id, pagination, idempotency, async status
```text
Follow .clinerules (read 02-backend.md and 04-tempo-domain.md). Task P1-02.

CREATE/CHANGE:
1. app/core/errors.py: base `AppError(code, status, title, detail, extra)` + subclasses NotFoundError, ConflictError, ValidationFailedError, UnauthorizedError, ForbiddenError,
   RateLimitedError(retry_after_seconds), DependencyUnavailableError, PreconditionFailedError. Stable machine-readable `code` strings (e.g. "auth.otp_invalid").
   Exception handlers return RFC 9457 `application/problem+json`: {type,title,status,code,detail,request_id,errors[]}. Map FastAPI/Pydantic validation errors into the same envelope (field path + code, never echo submitted secrets). Unhandled errors -> generic 500 without internals.
2. app/core/middleware.py: RequestIdMiddleware (accept `X-Request-ID` if it is a valid UUID else generate; echo in response; store in contextvar), SecurityHeadersMiddleware (nosniff, no-store for API responses, frame deny), and CORS configuration that is DISABLED by default (setting CORS_ORIGINS empty list).
3. app/schemas/common.py: `AsyncStatus` enum (pending, processing, succeeded, failed, retryable, cancelled, partial), `Page[T]` cursor pagination (items, next_cursor), `PageParams` (limit 1..100 default 20, cursor), `OperationResult` DTO (status, operation_id, retry_after_seconds|None, error_code|None).
4. app/core/idempotency.py: dependency/helper for the `Idempotency-Key` header on POST: Redis stores (key + user/anon scope + request hash) -> stored response for 24h; replay returns the same response with header `Idempotent-Replay: true`; same key with a different payload -> 409 `idempotency.key_reuse`. Key format validated (8-64 chars [A-Za-z0-9_-]).
5. Wire everything in create_app(); set OpenAPI tags metadata and servers placeholder.
6. tests: each error class, validation envelope, request-id propagation, pagination bounds, idempotency (first call, replay, mismatch, expiry with fakeredis).
ACCEPTANCE: backend-verify passes; every handler has a test.
```
Verify and push:
```powershell
Set-Location E:\Tempo; .\scripts\dev-up.ps1; .\scripts\backend-verify.ps1; if ($LASTEXITCODE -eq 0) { git add -A; git commit -m "feat(backend): problem+json errors, request id, pagination and idempotency"; git push } else { "CHECKS FAILED - NOT PUSHED. Send me the output." }
```

---
## P1-03 Structured logging with PHI redaction and audit log
```text
Follow .clinerules (read 02-backend.md and 04-tempo-domain.md). Task P1-03.

CREATE/CHANGE:
1. app/core/logging.py: structlog JSON logging (console renderer only in development), request_id and user_id (hashed) bound from contextvars, log level from Settings.
   A redaction processor that replaces values of keys: phone, phone_e164, otp, code, token, access_token, refresh_token, authorization, password, secret, national_id, value, systolic, diastolic, glucose, heart_rate, birth_date, weight, height, and any string matching an Iranian mobile pattern or a JWT pattern, with "[REDACTED]".
2. Request logging middleware: method, route template (not raw path with ids), status, duration_ms. Never log bodies or query strings.
3. app/models/audit.py: `AuditEvent` (id uuid, occurred_at, actor_user_id nullable, action str, entity_type, entity_id nullable, outcome (success|failure|denied), ip_hash nullable, user_agent_hash nullable, request_id, metadata JSONB with no PHI). Append-only: no update/delete methods in its repository; DB trigger NOT required but add a test that the repository exposes no mutation API.
4. app/repositories/audit.py and app/services/audit.py: `AuditService.record(...)` that validates metadata keys against an allow-list set (reject unknown keys in tests).
5. Alembic migration (autogenerate then review) for audit_events with indexes on (actor_user_id, occurred_at) and (entity_type, entity_id).
6. tests: redaction (nested dicts, lists, patterns), logging of a request leaves no phone/token, audit record roundtrip, metadata allow-list.
ACCEPTANCE: backend-verify passes; migration upgrades and downgrades.
```
Verify and push:
```powershell
Set-Location E:\Tempo; .\scripts\dev-up.ps1; .\scripts\backend-verify.ps1; if ($LASTEXITCODE -eq 0) { git add -A; git commit -m "feat(backend): structured logging with redaction and audit log"; git push } else { "CHECKS FAILED - NOT PUSHED. Send me the output." }
```

---
## P1-04 Users, sessions tables, crypto helpers, Iranian phone normalization
```text
Follow .clinerules (read 02-backend.md and 04-tempo-domain.md). Task P1-04.

CREATE/CHANGE:
1. app/core/crypto.py: `hmac_sha256_hex(value, pepper)` for lookups, `encrypt_text/decrypt_text` (AES-GCM via cryptography, key from DATA_ENCRYPTION_KEY base64, random nonce, versioned prefix "v1:"), `sha256_hex` for token hashing, `secure_random_token(nbytes)`.
2. app/core/phone.py: `normalize_iran_mobile(raw) -> str | None` returning E.164 `+989XXXXXXXXX`. Accept Persian/Arabic-Indic digits, spaces, dashes, "09...", "9...", "+98...", "0098...". Reject everything else (return None). `mask_phone` for display (e.g. +98912***4567).
3. app/models/user.py: `User` (id, phone_hash unique indexed, phone_encrypted, status enum [pending_onboarding, active, locked, deletion_requested, deleted], onboarding_state enum [not_started, consents, profile, baseline, permissions, devices, readiness, completed], last_login_at, timestamps, soft delete).
   `AuthSession` (id, user_id FK, device_id str(64), device_name, platform (android), refresh_token_hash unique, token_family_id uuid, created_at, last_used_at, expires_at, revoked_at nullable, revoked_reason nullable).
4. Repositories: `UserRepository` (get_by_phone_hash, create, get, set_status), `SessionRepository` (create, get_by_refresh_hash, revoke, revoke_family, revoke_all_for_user, list_active).
5. Alembic migration (reviewed) with proper indexes/constraints.
6. tests: crypto roundtrip + tamper detection + wrong key, phone normalization table (at least 25 cases incl. invalid), repositories against the test DB.
Do NOT create endpoints yet.
ACCEPTANCE: backend-verify passes; no plaintext phone stored (test asserts the column content is not the phone).
```
Verify and push:
```powershell
Set-Location E:\Tempo; .\scripts\dev-up.ps1; .\scripts\backend-verify.ps1; if ($LASTEXITCODE -eq 0) { git add -A; git commit -m "feat(backend): users, sessions, crypto helpers and phone normalization"; git push } else { "CHECKS FAILED - NOT PUSHED. Send me the output." }
```

---
## P1-05 Token service: JWT access + rotating refresh with reuse detection
```text
Follow .clinerules (read 02-backend.md and 04-tempo-domain.md). Task P1-05.

READ: docs/spec/screens/A-04.md and docs/spec/screens/P-06.md (session/security expectations), docs/spec/00-global.md.
CREATE/CHANGE:
1. app/services/token_service.py: `issue_session(user, device)` -> access JWT (claims: sub, sid, jti, iat, exp, typ="access") + opaque refresh token (256-bit, only its SHA-256 stored).
   `refresh(refresh_token, device_id)` rotates: old refresh marked used, new one issued in the same token_family; if an already-used refresh token is presented -> revoke the whole family, audit `auth.refresh_reuse_detected`, raise UnauthorizedError.
   `verify_access(token)` validates signature, exp, typ, and that the session is not revoked (Redis cache of revoked sids with TTL = access TTL, fallback DB).
   `revoke_session`, `revoke_all`.
2. Algorithm and secrets from Settings only; reject tokens with alg none/unexpected alg; clock skew leeway 10s.
3. tests: happy path, expired, tampered, wrong typ, revoked session, refresh rotation, refresh reuse -> family revoked, concurrent refresh (second call fails), device mismatch.
ACCEPTANCE: backend-verify passes.
```
Verify and push:
```powershell
Set-Location E:\Tempo; .\scripts\dev-up.ps1; .\scripts\backend-verify.ps1; if ($LASTEXITCODE -eq 0) { git add -A; git commit -m "feat(backend): jwt access tokens and rotating refresh sessions"; git push } else { "CHECKS FAILED - NOT PUSHED. Send me the output." }
```

---
## P1-06 OTP service and SMS providers (Kavenegar + mock)
```text
Follow .clinerules (read 02-backend.md and 04-tempo-domain.md). Task P1-06.

READ: docs/spec/screens/A-03.md, docs/spec/screens/A-04.md, docs/registry/qa-cases.json (QA-AUTH-*).
CREATE/CHANGE:
1. app/providers/sms/base.py: `SmsProvider` Protocol: `async send_otp(phone_e164: str, code: str) -> SmsResult` (status accepted|rejected|unavailable, provider_message_id|None).
2. app/providers/sms/kavenegar.py: httpx.AsyncClient implementation of Kavenegar "verify/lookup" (receptor, token=code, template=KAVENEGAR_OTP_TEMPLATE). Base URL configurable. Timeout 5s, one retry on network error, never logs phone/code/api key. IMPORTANT: verify the exact endpoint/params against Kavenegar's official documentation before coding and note the doc URL in the module docstring.
3. app/providers/sms/mock.py: `MockSmsProvider` keeps the last code per phone in memory ONLY when APP_ENV in (development,test). Provider factory `get_sms_provider(settings)`.
4. app/services/otp_service.py (Redis-backed):
   - request_otp(phone_e164, client_ip): enforce resend cooldown (OTP_RESEND_COOLDOWN_SECONDS), per-phone and per-IP sliding-window rate limits (config values), generate a 6-digit code with `secrets`, store ONLY an HMAC of the code (TTL OTP_TTL_SECONDS), attempts counter, send via provider. Returns `OtpRequestOutcome(cooldown_seconds, expires_in_seconds)` that is IDENTICAL whether the number belongs to an existing account or not.
   - verify_otp(phone_e164, code): constant-time compare, max OTP_MAX_ATTEMPTS then lock for a configurable period, code is single-use (replay fails), expired -> specific error.
   - Dev fixture: if DEV_OTP_FIXTURE_ENABLED and APP_ENV != production, the fixed code is accepted; production config already refuses to start with the flag (verify with a test).
5. tests (fakeredis + mock provider): valid, wrong, expired, incomplete input, replay, attempts exhausted, cooldown, rate limits, identical outcome for existing/new, provider failure -> recoverable error without consuming the cooldown wrongly, no secrets in logs.
ACCEPTANCE: backend-verify passes; all QA-AUTH scenarios relevant to OTP have a matching test name (e.g. test_qa_auth_...).
```
Verify and push:
```powershell
Set-Location E:\Tempo; .\scripts\dev-up.ps1; .\scripts\backend-verify.ps1; if ($LASTEXITCODE -eq 0) { git add -A; git commit -m "feat(backend): otp service with kavenegar and mock sms providers"; git push } else { "CHECKS FAILED - NOT PUSHED. Send me the output." }
```

---
## P1-07 Auth endpoints and current-user dependencies
```text
Follow .clinerules (read 02-backend.md and 04-tempo-domain.md). Task P1-07.

READ: docs/spec/screens/A-00.md, A-03.md, A-04.md, docs/spec/05-twelve-core-user-flows.md (UF-01, UF-02, UF-03), docs/registry/actions.json (send-otp, verify-otp, resend-otp, start-login, start-signup).
CREATE/CHANGE:
1. app/schemas/auth.py and app/api/v1/endpoints/auth.py:
   - POST /api/v1/auth/otp/request {phone, intent: signup|login} -> 202 {cooldown_seconds, expires_in_seconds}. Same response shape for existing/new numbers. 422 for malformed numbers uses a generic code, 429 includes retry_after.
   - POST /api/v1/auth/otp/verify {phone, code, device:{device_id, device_name, platform}} -> 200 {access_token, refresh_token, expires_in, user:{id, onboarding_state, is_new_user}}; creates the user ONLY after a verified OTP (intent signup or unknown number); returning users get a fresh session.
   - POST /api/v1/auth/refresh, POST /api/v1/auth/logout, POST /api/v1/auth/logout-all, GET /api/v1/auth/sessions, DELETE /api/v1/auth/sessions/{id} (own sessions only).
2. app/api/deps.py: `get_current_session`, `get_current_user` (rejects locked/deleted accounts with distinct but non-leaky codes), `require_active_user`.
3. Audit events for: otp requested, verified, failed, session created, refresh reuse, logout.
4. Idempotency-Key supported on otp/request.
5. tests (API level): signup flow, login flow, wrong/expired/replayed code, rate-limited, refresh, logout invalidates the access token immediately, sessions list/revoke ownership (cannot revoke another user's session -> 404), responses never reveal whether a number exists before verification.
ACCEPTANCE: backend-verify passes; OpenAPI shows all endpoints with documented errors.
```
Verify and push:
```powershell
Set-Location E:\Tempo; .\scripts\dev-up.ps1; .\scripts\backend-verify.ps1; if ($LASTEXITCODE -eq 0) { git add -A; git commit -m "feat(backend): auth endpoints with otp, sessions and current-user deps"; git push } else { "CHECKS FAILED - NOT PUSHED. Send me the output." }
```

---
## P1-08 Consent ledger and revocation events
```text
Follow .clinerules (read 02-backend.md and 04-tempo-domain.md). Task P1-08.

READ: docs/spec/screens/A-05.md, P-04.md, AI-03.md, F-05.md, docs/spec/00-global.md, docs/spec/07-shared-data-services-and-integration-con.md.
CREATE/CHANGE:
1. app/models/consent.py: `ConsentDocument` (type, version, locale="fa", content_hash, effective_from, is_placeholder bool) and `ConsentRecord` (id, user_id, consent_type, document_version, decision granted|revoked, purpose, scope JSONB, source_screen_id, recorded_at, ip_hash). ConsentRecord is APPEND-ONLY; current state = latest record per (user, type).
   ConsentType enum: account_terms (required), health_data, device_data, ai_processing, notifications, family_sharing. These are consent records only - NOT OS permissions, NOT in-app permissions.
2. Seed (migration or idempotent startup seeding script) placeholder documents v0 for each type flagged is_placeholder=true; legal text is NOT invented: content = "PENDING LEGAL TEXT".
3. app/services/consent_service.py: `get_state(user)`, `record_batch(user, decisions, source_screen_id)` (idempotent per decision+version), `revoke(user, type)`. Required type account_terms cannot be left ungranted to complete onboarding; optional types never block.
4. Revocation events: table `consent_events` (outbox) + `ConsentEventDispatcher` with a registry of async subscribers. Register stub subscribers (clearly named, tested for being invoked) for: ai_memory_purge, family_share_revoke, token_scope_refresh, cache_invalidate. Real behavior is added in later phases.
5. Endpoints: GET /api/v1/consents (documents + current state), PUT /api/v1/consents (batch, Idempotency-Key supported), POST /api/v1/consents/{type}/revoke. All require an authenticated active user and write audit events.
6. tests: independent grant/deny per type, versioning (new document version marks state "needs_reconsent"), revoke triggers subscribers, append-only guarantee, required-type rule, idempotent batch, failure leaves no partial writes.
ACCEPTANCE: backend-verify passes.
```
Verify and push:
```powershell
Set-Location E:\Tempo; .\scripts\dev-up.ps1; .\scripts\backend-verify.ps1; if ($LASTEXITCODE -eq 0) { git add -A; git commit -m "feat(backend): versioned consent ledger with revocation events"; git push } else { "CHECKS FAILED - NOT PUSHED. Send me the output." }
```

---
## P1-09 Authorization and consent-gating dependencies
```text
Follow .clinerules (read 02-backend.md and 04-tempo-domain.md). Task P1-09.

READ: docs/spec/00-global.md (security rules), docs/registry/qa-cases.json (QA-SEC-*, QA-PRV-* if present).
CREATE/CHANGE:
1. app/core/permissions.py: `Permission` enum for server-side capabilities (e.g. health.read, health.write, devices.manage, ai.retrieve, family.share, export.request, account.delete) and a policy function mapping consent state -> allowed permissions.
2. app/api/deps.py: `require_consent(ConsentType)` dependency factory returning 403 `consent.required` (with the missing consent type) when the latest consent is not granted or needs re-consent; `require_owner(resource_user_id)` helper that returns 404 (not 403) for other users' resources.
3. A reusable `OwnedResourceRepositoryMixin` pattern (documented in docstring) so every repository query filters by user_id by default.
4. Apply nothing to real endpoints yet except a tiny internal test router (only registered in APP_ENV=test) used to prove behavior.
5. tests: no token -> 401, revoked consent -> 403 immediately after revocation, another user's resource -> 404, soft-deleted users blocked, test that enumerates all registered /api/v1 routes and fails if a non-public route lacks an auth dependency (public allow-list: health, auth otp request/verify/refresh, consent documents if public).
ACCEPTANCE: backend-verify passes; the route-enumeration test exists and passes.
```
Verify and push:
```powershell
Set-Location E:\Tempo; .\scripts\dev-up.ps1; .\scripts\backend-verify.ps1; if ($LASTEXITCODE -eq 0) { git add -A; git commit -m "feat(backend): authorization policies and consent gating"; git push } else { "CHECKS FAILED - NOT PUSHED. Send me the output." }
```

---
## P1-10 Profile, health baseline and onboarding state
```text
Follow .clinerules (read 02-backend.md and 04-tempo-domain.md). Task P1-10.

READ: docs/spec/screens/A-06.md, A-07.md, A-10.md, A-11.md, P-01.md, P-02.md, docs/registry/actions.json (save-profile, save-baseline).
CREATE/CHANGE:
1. Models: `Profile` (user_id unique, display_name, birth_date nullable, sex enum male|female|other|prefer_not_to_say nullable, entry_method, updated_at) and `HealthBaseline` (user_id unique, height_cm nullable, weight_kg nullable, condition_heart/condition_sleep/condition_diabetes bool, condition_other text nullable, entry_method, recorded_at, schema_version). Missing values are NULL, never 0.
2. Schemas with validation of FORMAT/PLAUSIBLE STRUCTURE only: display_name 1-60 chars trimmed; birth_date not in the future and not older than 120 years; height 50-260 cm and weight 2-500 kg as configurable input-sanity bounds (settings), explicitly NOT clinical thresholds; 0 and negative rejected.
3. Endpoints: GET/PUT /api/v1/profile, GET/PUT /api/v1/profile/baseline (partial updates allowed; skipping is allowed), GET /api/v1/onboarding/state, POST /api/v1/onboarding/advance {to_state} (server validates the legal transition order) and POST /api/v1/onboarding/complete (server-confirmed; works with no device and insufficient data).
4. Audit events for profile/baseline changes (field names only, never values).
5. tests: save/skip paths, invalid values per field, omitted stays NULL, illegal onboarding transition rejected, complete without profile data succeeds, other users cannot read these.
ACCEPTANCE: backend-verify passes.
```
Verify and push:
```powershell
Set-Location E:\Tempo; .\scripts\dev-up.ps1; .\scripts\backend-verify.ps1; if ($LASTEXITCODE -eq 0) { git add -A; git commit -m "feat(backend): profile, baseline and onboarding state"; git push } else { "CHECKS FAILED - NOT PUSHED. Send me the output." }
```

---
## P1-11 Health measurement domain: models, units, provenance, dedupe
```text
Follow .clinerules (read 02-backend.md and 04-tempo-domain.md). Task P1-11.

READ: docs/spec/00-global.md (data rules), docs/spec/07-shared-data-services-and-integration-con.md, docs/spec/screens/H-06.md, H-07.md, S-04.md, S-05.md, S-08.md, S-09.md, S-10.md.
CREATE/CHANGE:
1. app/domain/health/ (pure Python, no FastAPI/SQLAlchemy): enums MetricType (heart_rate, steps, sleep_duration, blood_pressure, blood_glucose, spo2, weight, activity_minutes), SourceType (device, health_platform, phone_sensor, manual, import), EntryMethod (device_auto, platform_sync, manual, imported), Quality (unknown, valid, estimated, invalid), Freshness (fresh, stale, missing, unconfigured).
   `UnitCatalog`: allowed units per metric and pure physical conversions (e.g. blood glucose mg/dL<->mmol/L with factor 18.0182, weight kg<->lb). NO normal ranges, NO scoring.
   `SourcePrecedence` (configurable ordered list, default: device > health_platform > phone_sensor > import > manual) and `resolve_conflict(candidates)` that keeps ALL records and marks one as preferred (never deletes provenance).
   `dedupe_key(user_id, metric, source_id, observed_at, value, unit)`.
2. app/models/measurement.py: `Measurement` (id, user_id, metric_type, value_num, value_secondary nullable (diastolic), unit, observed_at, received_at, tz_offset_minutes, source_type, source_id nullable, device_id nullable, entry_method, quality, provenance JSONB, schema_version, dedupe_key unique per user, corrects_id nullable, is_preferred bool, deleted_at nullable, created_at) with indexes (user_id, metric_type, observed_at desc).
3. Repository + service `MeasurementService` (create_one, create_batch idempotent via dedupe_key, correct(record) creates a NEW record linked by corrects_id and audits, soft_delete audits). Missing is represented by absence of rows, never by 0; invalid values (NaN, inf, negative where physically impossible per catalog) rejected with field errors.
4. `FreshnessService`: per metric returns last observed_at, source, quality and Freshness. Stale thresholds come from a settings table `FRESHNESS_THRESHOLDS_JSON`; when not configured for a metric the state is `unconfigured` (never guessed).
5. Alembic migration (reviewed).
6. tests: unit conversion roundtrips, missing != zero, stale/missing/unconfigured, duplicate batch replay, source conflict keeps all records, correction chain, timezone offsets across midnight, invalid values.
ACCEPTANCE: backend-verify passes; domain package has no framework imports (test with an import check).
```
Verify and push:
```powershell
Set-Location E:\Tempo; .\scripts\dev-up.ps1; .\scripts\backend-verify.ps1; if ($LASTEXITCODE -eq 0) { git add -A; git commit -m "feat(backend): health measurement domain with units, provenance and dedupe"; git push } else { "CHECKS FAILED - NOT PUSHED. Send me the output." }
```

---
## P1-12 Measurement and freshness API
```text
Follow .clinerules (read 02-backend.md and 04-tempo-domain.md). Task P1-12.

READ: docs/spec/screens/S-04.md, S-05.md, S-08.md, S-09.md, S-10.md, S-12.md, S-15.md, S-16.md, H-06.md, H-07.md, docs/registry/actions.json.
CREATE/CHANGE:
1. Endpoints (all require active user + consent `health_data` granted; return 403 consent.required otherwise):
   - POST /api/v1/measurements (manual entry, Idempotency-Key), POST /api/v1/measurements/batch (device/platform sync, max 500 items, per-item result with status succeeded|duplicate|rejected + reason, overall AsyncStatus succeeded|partial|failed),
   - GET /api/v1/measurements (filters: metric, from, to, source_type; cursor pagination, newest first),
   - GET /api/v1/measurements/{id}, POST /api/v1/measurements/{id}/correct, DELETE /api/v1/measurements/{id} (soft delete + audit),
   - GET /api/v1/health/freshness (per-metric Freshness from FreshnessService), GET /api/v1/health/timeline (merged chronological events, paginated).
2. Response DTOs always include value, unit, observed_at, received_at, tz_offset_minutes, source_type, source_id, quality, entry_method (so the UI can show provenance).
3. tests: manual create, batch with duplicates and invalid items (partial), consent revoked -> 403, ownership 404, pagination, correction and delete audit, freshness with and without configured thresholds, a user with no data gets empty lists (not zeros).
ACCEPTANCE: backend-verify passes.
```
Verify and push:
```powershell
Set-Location E:\Tempo; .\scripts\dev-up.ps1; .\scripts\backend-verify.ps1; if ($LASTEXITCODE -eq 0) { git add -A; git commit -m "feat(backend): measurement and freshness api"; git push } else { "CHECKS FAILED - NOT PUSHED. Send me the output." }
```

---
## P1-13 OpenAPI export, contract test and backend docs
```text
Follow .clinerules (read 02-backend.md and 04-tempo-domain.md). Task P1-13.

CREATE/CHANGE:
1. scripts/export_openapi.py (inside backend/scripts/): writes the schema to docs/api/openapi.json with sorted keys; deterministic.
2. tests/api/test_openapi_contract.py: fails when docs/api/openapi.json is out of date, when any operation lacks a summary/tag/operationId, or when an operation lacks 401/403 documentation if it is protected.
3. docs/api/README.md: conventions (errors, pagination, idempotency, auth, consent gating, AsyncStatus vocabulary), plus a table "Endpoint | Screen IDs | Action IDs" for everything built so far.
4. backend/README.md: final run/test/migrate instructions; docs/ROADMAP.md: tick Phase 1.
ACCEPTANCE: backend-verify passes; exported file committed.
```
Verify and push:
```powershell
Set-Location E:\Tempo; .\scripts\dev-up.ps1; .\scripts\backend-verify.ps1; if ($LASTEXITCODE -eq 0) { git add -A; git commit -m "docs(backend): openapi export and contract test"; git push } else { "CHECKS FAILED - NOT PUSHED. Send me the output." }
```
