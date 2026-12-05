# 7. Shared Data, Services and Integration Contracts

## 7.1 Minimum health-record envelope

| **Required data lineage  **Do not store a health value as a bare number. Each measurement must retain the user, metric type, value, unit, source/device, entry method, observed time, received time, timezone/offset, quality status, provenance and schema/version metadata. |
| --- |

| **Field** | **Purpose / rule** |
| --- | --- |
| record_id / user_id | Stable record identity and owner; enforce authorization for every read/write. |
| metric_type / value | Typed metric identifier and normalized value; retain original source representation where appropriate. |
| unit | Explicit unit; do not infer or silently convert without preserving the source value. |
| source / device_id | Device, platform, manual entry, imported file or other validated source. |
| entry_type | Distinguish device-measured, user-entered, imported, estimated or derived values. |
| observed_at / received_at | When the user/device measured it and when TEMPO received it. |
| timezone / offset | Required for correct local display and time-based calculations. |
| quality_status | Valid, invalid, stale, missing, partial or unverified as applicable. |
| provenance | Original source/event/document and transformation history. |
| schema_version / algorithm_version | Allow data migration and traceable derived metrics/insights. |

## 7.2 Core entities implied by the flows

| **Entity (proposed domain model)** | **Used by screens / workflows** | **Key implementation notes** |
| --- | --- | --- |
| User / Profile | A-03 to A-07; P-01/P-02 | Separate identity data from sensitive health profile; support optional fields and corrections. |
| Session / DeviceSession | A-03/A-04; P-06/P-15 | Server-issued session; refresh-token lifecycle; revoke other sessions; isolate caches between accounts. |
| ConsentRecord / PermissionGrant | A-05/A-08; AI-03; F-05; P-04/P-05 | Version, purpose, scope, source, timestamp and revocation event; keep OS permissions distinct. |
| HealthMeasurement / Symptom / Medication | S-04 to S-15; H-07 | Typed records with units, observed time, source, quality and provenance; medication entry is not prescribing. |
| HealthDocument / ExtractionDraft / ApprovedDocument | S-16 to S-19 | Keep original file, extracted draft and approved data separate; secure access and virus scanning. |
| Insight / Recommendation / ScoreRun | H-00 to H-03; S-01 to S-03 | Versioned algorithm and evidence lineage; no scores without approved formula/data sufficiency. |
| Device / SyncRun | DVC-00 to DVC-06; H-06 | Compatibility matrix, pairing state, permissions, sync ID, checkpoint, dedup and recoverable failures. |
| Conversation / AIResponse / AIMemory / AIPermission | AI-00 to AI-06 | Permission-aware retrieval, model/prompt version, evidence, safety result and opt-in removable memory. |
| FamilyGroup / Invitation / ShareGrant | F-00 to F-07; S-19 | Identity verification, role, scope, expiry, one-time token, revocation and audit log. |
| Notification / Reminder | H-04/H-05; AI-06; P-03; F-06 | Unique IDs, channel, delivery receipt, opened/acknowledged/resolved states; protect lock-screen privacy. |
| ExportJob / DeletionRequest / SupportTicket | P-09 to P-12 | Async status, ownership, safe download/receipt, consent and traceable completion. |
| SOSRequest | SOS-00/SOS-01 | Gated entity; only implement after operational approval, verified recipients/channels and delivery receipts. |

## 7.3 Service boundaries to define before production build

- Authentication/OTP/session service; rate limits, replay prevention, account-recovery flow and current-device session handling.

- Consent and permission service; versioned consent ledger plus native OS permission adapters.

- Profile and health-record API; typed metrics, data dictionary, unit normalization, source precedence and deduplication.

- Device integration layer; compatibility matrix, native pairing, background sync, checkpoint, retries and conflict policy.

- Score/insight/recommendation engine; approved formulas, per-metric freshness/coverage rules and versioning.

- Local AI orchestrator; on-device/local runtime, permission-aware retrieval, evidence generation, safety fallback, model registry and memory store.

- Family invitation/sharing authorization; identity verification, least-privilege scopes, expiry and immediate revocation.

- Notification/reminder service; in-app/push channels, delivery receipts and privacy-safe previews.

- Document storage and OCR; file validation, malware scanning, draft extraction, explicit approval and time-limited sharing.

- Export, account deletion, support operations and SOS only after the relevant policy and operational contracts are approved.

