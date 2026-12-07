# TEMPO API

The versioned API is rooted at `/api/v1`. The deterministic OpenAPI schema is
checked in at [`openapi.json`](./openapi.json) and exported from `backend/` with
`python scripts/export_openapi.py`.

## Conventions

- **Errors:** RFC 9457 `application/problem+json` with stable `code`, `detail`,
  `request_id`, and field-level `errors`. Do not expose stack traces or
  distinguish accounts before authentication is complete.
- **Pagination:** list endpoints use an opaque `cursor`, newest first, and
  return `{ "items": [...], "next_cursor": "..." }`. A null cursor means there
  is no next page. Cursors are not filters or authorization tokens.
- **Idempotency:** send `Idempotency-Key` on retryable POST requests. Keys are
  scoped to the authenticated caller; reusing one with a different request
  returns a conflict. Measurement batch ingestion is independently idempotent
  per measurement deduplication key.
- **Authentication:** protected endpoints require a bearer access token and an
  active account. Ownership checks return 404 for records that are absent or
  belong to another user.
- **Consent:** health measurement, freshness, and timeline endpoints require
  the current `health_data` consent decision to be granted. A missing or
  revoked grant returns 403 with code `consent.required`.
- **Asynchronous status vocabulary:** `pending`, `processing`, `succeeded`,
  `partial`, `failed`, `retryable`, and `cancelled`. Measurement batch responses
  use `succeeded`, `partial`, or `failed`; duplicate items are successful
  replays, not new writes.
- **Health data:** response records retain value, unit, observed and received
  timestamps, timezone offset, source, quality, entry method, and provenance.
  Missing data is represented by an empty collection or `missing` freshness,
  never by a numeric zero. Freshness thresholds are only reported when
  explicitly configured.

## Endpoint | Screen IDs | Action IDs

| Endpoint | Screen IDs | Action IDs |
| --- | --- | --- |
| `POST /api/v1/auth/otp/request` | A-03 | `send-otp` |
| `POST /api/v1/auth/otp/verify` | A-04 | `verify-otp` |
| `POST /api/v1/auth/refresh` | A-00 | — |
| `POST /api/v1/auth/logout` | P-15 | `confirm-logout` |
| `POST /api/v1/auth/logout-all`, `GET /api/v1/auth/sessions`, `DELETE /api/v1/auth/sessions/{session_id}` | P-06 | `revoke-sessions` |
| `GET/PUT /api/v1/consents` | A-05, P-04, P-05 | `save-consents`, `save-privacy`, `save-permissions` |
| `POST /api/v1/consents/{consent_type}/revoke` | P-04, P-05 | `save-privacy`, `save-permissions` |
| `GET/PUT /api/v1/profile` | A-06, P-01 | `save-profile`, `save-personal` |
| `GET/PUT /api/v1/profile/baseline` | A-07, P-02 | `save-baseline`, `save-health-profile` |
| `GET/POST /api/v1/onboarding/*` | A-05 to A-11 | `save-consents`, `save-profile`, `save-baseline`, `grant-primer`, `check-initial-data` |
| `POST /api/v1/measurements` | H-07, S-08, S-09 | `save-quick`, `save-bp`, `save-glucose` |
| `POST /api/v1/measurements/batch` | H-06, DVC-05 | `sync-now` |
| `GET /api/v1/measurements`, `GET /api/v1/measurements/{id}` | S-04, S-05, S-08, S-09, S-10, S-16 | — |
| `POST /api/v1/measurements/{id}/correct`, `DELETE /api/v1/measurements/{id}` | S-16 | — |
| `GET /api/v1/health/freshness` | H-06 | — |
| `GET /api/v1/health/timeline` | S-15 | — |
| `GET /api/v1/health/live`, `GET /api/v1/health/ready` | Operational probes | — |
