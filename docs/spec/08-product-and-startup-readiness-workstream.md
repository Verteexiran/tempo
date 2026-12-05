# 8. Product and Startup Readiness Workstreams

These are project-level workstreams included in the v3 handoff. They are not extra screens. The team should track them as separate decisions, engineering tasks and release gates.

## Product scope, target users and intended use

**Priority: **P0 · Before MVP

- Select one primary first-release user/problem (individual, caregiver/family or organization/clinic); do not target all segments at once.

- Write intended use and explicit non-goals. Separate wellness/awareness from diagnosis/treatment.

- Define user, caregiver, support, operations and clinical-reviewer roles and permissions.

- Keep SORA, diagnosis, disease prediction and operational SOS outside MVP until separate approval gates pass.

- Create the final design system and UX/UI independently from the HTML while preserving IDs.

## Clinical safety and content governance

**Priority: **P0 · Before health claims

- Assign a clinical owner/reviewer for health content, alerts, metrics and AI responses.

- Define red-flag policy and safe escalation; a language model must not act as the sole triage decision-maker.

- Document Health Score/Readiness/SORA formula, target population, exclusions, missing-data policy and versioning before displaying a calculated value.

- Show evidence level, uncertainty, stale/insufficient data and measurement limitations; avoid unsupported causal language.

- Maintain a risk register with severity, likelihood, mitigation, owner and residual risk; test human factors and misuse.

## Health data model and quality

**Priority: **P0 · Before data architecture

- Create a data dictionary for every metric: identifier, definition, unit, datatype, valid range, source, method, frequency and retention.

- Preserve user, source/device, observed_at, received_at, timezone/offset, unit, quality, provenance and schema version on each record.

- Distinguish missing, stale, invalid, estimated, user-entered and device-measured values. Missing is never zero.

- Define unit normalization, deduplication, source precedence, conflict resolution and audited corrections.

- Define per-algorithm data sufficiency and freshness thresholds; do not assume one threshold fits every metric.

## Technical architecture, APIs and reliability

**Priority: **P0 · Before full implementation

- Write API contracts for auth, profile, consent, metrics, devices, sync, notifications, AI, family sharing, documents, export, support and deletion.

- Define async state machines: pending, processing, succeeded, failed, retryable and cancelled. UI must wait for confirmation.

- Use idempotency keys for sync, upload, sharing, invitations and retryable writes.

- Define offline-first queue/checkpoint/retry/backoff/conflict behavior and identify local vs server state.

- Version schemas, APIs, algorithms and AI models; plan migration and backward compatibility.

- Approve SLOs for uptime, sync latency, crash-free sessions, backup/restore and incident response.

## Privacy, security and data protection

**Priority: **P0 · Release blocker

- Complete threat modeling and a data-flow map from collection through AI, family sharing, export, backup and deletion.

- Encrypt data in transit and at rest; use secure OS key stores; never embed secrets in client code.

- Enforce RBAC/ABAC authorization on every sensitive backend request.

- Implement a consent ledger with text version, purpose, category, timestamp, source and revocation propagation.

- Keep audit logs for sensitive access without logging unnecessary PHI, medication names or private message bodies.

- Define retention, deletion propagation across database/files/models/caches/backups and legal exceptions.

- Protect files with MIME sniffing, malware scanning, short-lived signed URLs, size limits and ownership checks.

- Run incident/breach response, backup restore drills, vulnerability disclosure and penetration testing.

## Local AI governance and evaluation

**Priority: **P0 · Before enabling personal AI

- Prove local inference architecture: model, runtime, weight storage, network path and telemetry. Do not use “local-first” as an unverified marketing claim.

- Maintain model registry with model/quantization/prompt/policy/device versions and rollback capability.

- Apply permission-aware retrieval before data reaches the model, not only after response generation.

- Evaluate groundedness, evidence accuracy, hallucination, refusal, prompt injection, leakage and performance on target devices.

- Provide safety fallbacks for urgent symptoms, diagnosis/prescription requests and insufficient data.

- Memory must be opt-in, inspectable, purpose-limited, removable and affected by permission revocation.

- Monitor quality with minimal sensitive telemetry.

## Device ecosystem and integrations

**Priority: **P1 · Before connected beta

- Maintain compatibility matrix by manufacturer, model, firmware, OS version, API capability, permissions and test date.

- Document supported sources and measurement limitations; a supported brand does not imply all models work.

- Test disconnect/reconnect, background execution, battery saver, timezone, clock drift, duplicates and device ownership changes.

- Separate pairing, authorization, data sync and data freshness in the user experience.

## Accessibility, localization and real-device UX

**Priority: **P1 · Before public beta

- Test contrast, focus order, screen-reader labels, touch targets, zoom and text scaling.

- Test RTL/LTR, Persian/English, digits, Jalali/Gregorian calendar, timezones and units; language must not change timezone.

- Design for older users and users with limitations: plain language, understandable errors, large tap targets and low-step critical tasks.

- Test real devices with different screen sizes, memory, CPU and network conditions.

- Define empty/loading/offline/error/permission-denied/stale/partial-success and undo/retry states.

## Business model, pricing and acquisition

**Priority: **P1 · Before commercialization

- Choose one market wedge and one 30-day user value proposition; validate B2C, clinic and employer channels separately.

- Run user interviews and a limited pilot with success criteria; establish problem-solution fit.

- Test freemium/premium, B2B2C or device-bundle models and willingness to pay.

- Do not sell health data or make emergency/safety information dependent on payment.

- Calculate unit economics: local inference, support, infrastructure, storage, device integration, CAC, conversion, churn and gross margin.

- Define server-side pricing and entitlements before activating P-14.

## Operations, support and growth metrics

**Priority: **P1 · Before launch

- Build operational monitoring for crashes, failed sync, OTP delivery, export/deletion backlog, device errors and AI safety events.

- Define support owner, response SLA, ticket categories and escalation for safety/security events.

- Track activation, onboarding completion, consent by purpose, weekly active users, retention and task completion.

- Track data freshness, sync success, duplicate rate, missing data, AI groundedness and unsafe output rate.

- Run a consented pilot with feedback protocol, stop criteria and incident response.

- Define release management, feature flags, staged rollout, rollback and user-facing changelog.

## Regulatory classification, claims and market launch

**Priority: **P0 · Before market release

- Define target market and intended use for each release; determine whether the product is wellness software or may be regulated medical-device software.

- Review health-data hosting, privacy, consumer protection and health advertising requirements with qualified local counsel for each market.

- Align all website, sales, pitch and in-app claims with approved intended use and evidence.

- Publish and version data-processing terms, vendor/subprocessor list, terms of use, privacy notice, consent text and retention policy.

- Maintain provenance and clinical/performance evidence for algorithms that can influence health decisions.

