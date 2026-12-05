# TEMPO — 50 Sequential Developer Prompts

**Version:** 1.0  |  **Language:** English  |  **Based on:** TEMPO Full Screen-by-Screen Developer Specification v3.1 (4 December 2026)

## How to use this pack

Run these prompts **one at a time, in numerical order**, in the same coding workspace. Do not paste all 50 prompts into Cline in one request. Each prompt is intended to produce a small, reviewable implementation increment. After each prompt, inspect the diff, run the stated tests, commit or checkpoint the working result, and only then continue. If a prompt is blocked by a missing approved UX/UI, backend contract, clinical formula, legal approval, price, supported-device matrix or SOS approval, do not guess; document the blocker and continue only with independent work.

## Required source files

- `TEMPO_Full_Screen_by_Screen_Developer_Specification_EN_v3_1.docx` / `.md` — authoritative page-by-page behavior, fields, navigation, validations and acceptance rules.
- `TEMPO_Clickable_Prototype_v3_Developer_Handoff_FA.html` — runnable behavioral reference only; **not** the final visual design.
- `TEMPO_Developer_Handoff_v3_FA.json` — Screen ID, Flow ID, Action ID and QA registry.
- The repository engineering rules and approved final UX/UI assets.

## Global guardrails

- Preserve all 80 Screen IDs, 12 Flow IDs, 65 Action IDs and all QA identifiers.
- Approved final UX/UI controls appearance; the specification controls behavior; the HTML is an interaction reference; the JSON is the identifier registry.
- Missing data is not zero; stale data is not fresh; simulated data is not real health data.
- Consent, in-app permissions and native OS permissions are separate. Sensitive authorization is enforced server-side.
- Do not invent Health Score/Readiness/SORA formulas, medical thresholds, legal text, subscription prices/entitlements, device compatibility or real SOS behavior.
- Never show success before the authoritative service/native platform confirms success.
- Local AI must remain local-first; no cloud fallback unless explicitly approved.
- Keep prototype-only workbench UI out of the production app.

## Prompt sequence

### Prompt 01 — Repository reconnaissance and implementation baseline

**Scope:** Project-wide · no screen implementation yet

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Inspect the complete repository, its package/build configuration, app entry points, routing, state management, styling system, localization, persistence, test setup and any existing backend/native integrations. Read all project instructions and identify the current framework and supported platforms from the repository itself; do not assume a stack. Compare the current codebase with the four TEMPO source documents named above. Do not refactor or implement features in this task. Produce a concise implementation baseline in the repository (for example, `docs/tempo-implementation-baseline.md`) containing: current architecture, reusable code worth keeping, missing foundations, risky legacy areas, available test commands, build/run commands, and the proposed order for the remaining 49 prompts. Explicitly identify whether approved final UX/UI assets are present. If they are missing, record that visual styling is a dependency and explain which structural work can safely proceed without it.

Acceptance: the project builds in its current state or the existing build failures are documented with reproducible commands; no production source files are modified; the baseline identifies real files and does not guess.
```

### Prompt 02 — Create a complete source traceability and coverage map

**Scope:** All 80 screens · all 12 flows · all 65 actions · all 48 QA cases

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Build a traceability registry from the v3.1 English screen specification and v3 JSON manifest. Verify all 80 Screen IDs, all 12 Flow IDs (UF-01, UF-02, UF-03, UF-04, UF-05, UF-06, UF-07, UF-08, UF-09, UF-10, UF-11, UF-12), all 65 Action IDs and all 48 QA case IDs. For each screen, capture its canonical name, module, entry/exit destinations, controls/actions, related flows, and QA references. Compare the registry with the HTML prototype and report missing, duplicate, renamed or mismatched identifiers. Do not silently normalize or rename an ID. Add a machine-checkable validation script or test that fails when a referenced Screen ID or Action ID is missing, and document any intentional route-only controls separately from Action IDs. Keep this registry as the shared implementation reference for later prompts.

Acceptance: the validation reports exact coverage counts; every screen and action can be traced to its source; discrepancies are listed for owner review rather than auto-corrected.
```

### Prompt 03 — Establish the application architecture and screen routing

**Scope:** Application-wide routing · Screen ID registry

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement or formalize the app's screen/navigation architecture using the framework already present in the repository. Create a typed route/screen registry for all 80 Screen IDs, including A-00–A-11, H-00–H-07, S-00–S-19, AI-00–AI-06, F-00–F-07, DVC-00–DVC-06, P-00–P-15 and SOS-00–SOS-01. Preserve the exact IDs and names from the specification. Support forward navigation, back navigation, deep-link entry where applicable, guarded destinations, and a predictable unknown-route fallback. Keep global tab destinations mapped to H-00, S-00, AI-00, F-00 and P-00 as specified. Do not build the page UIs in this task; create the foundation and route tests only.

Acceptance: every declared route resolves; invalid destinations fail safely; navigation state is typed; back behavior does not create loops; tests cover route lookup and tab mapping.
```

### Prompt 04 — Build the app shell and primary navigation

**Scope:** Global application shell · five main tabs

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Build the production app shell around the approved UX/UI assets. Include the app-level status/header region, safe-area handling, content viewport, loading/error overlay slots and the five primary destinations: Home (H-00), Health (S-00), Assistant (AI-00), Family (F-00) and Profile (P-00). Device and settings subflows must remain reachable through the mappings in the specification without adding undocumented primary tabs. Keep the developer-only prototype workbar, screen index, side inspectors and QA controls out of the production app. Ensure tab selection reflects the current screen's owning module and that nested screens can return correctly. If final visual assets are unavailable, implement only structural behavior using existing project components and record the visual dependency.

Acceptance: all five tabs navigate correctly; nested pages keep the correct active tab; safe areas and scrolling work on supported screen sizes; developer prototype panels are not shipped.
```

### Prompt 05 — Create reusable UI components and interaction states

**Scope:** Shared components · buttons · fields · cards · dialogs · feedback

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Create or consolidate reusable, accessible components needed by the screen specification: primary/secondary/destructive buttons, text and numeric inputs, selects, checkboxes/toggles, OTP cells, cards, list rows, metric tiles, charts/empty chart containers, badges, bottom sheets/dialogs, inline validation, toast/status feedback, loading skeletons, empty states and error panels. Follow the approved final design system if available; otherwise avoid copying the prototype's exact visual styling and build neutral components consistent with the repository's existing conventions. Components must expose disabled, loading, error, selected, read-only and success/pending states. Do not use decorative controls without behavior.

Acceptance: components have typed props, semantic labels, keyboard/focus behavior and unit tests for the important states; screens can reuse them without duplicating interaction logic.
```

### Prompt 06 — Implement localization, RTL/LTR and locale formatting

**Scope:** A-02 · P-07 · all Persian/English screens

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement a localization layer for Persian and English using the repository's existing localization approach, or add the smallest suitable solution. Support true RTL for Persian and LTR for English without mirroring numeric identifiers, phone numbers, units or timestamps incorrectly. Keep language, time zone and calendar as three independent preferences. Centralize labels and messages instead of embedding translated strings in UI components. Format Persian/Latin digits, dates, time, units and pluralization consistently; support Jalali/Gregorian calendar selection where specified. Preserve the selected language across app restarts only after persistence succeeds. Do not claim that English localization is complete until every shipped screen string is translated.

Acceptance: direction switches correctly; layout and focus order remain correct in both directions; locale, time zone and calendar changes are independent; tests cover representative dates, numbers, units and long text.
```

### Prompt 07 — Define health-domain models and data-quality rules

**Scope:** Health data model · profile baseline · metrics · provenance

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Create typed domain models and a data dictionary for profile, baseline, measurements, symptoms, medications, reports and device-sourced readings. Every health datapoint must preserve user ID, source/device ID, observed time, received time, timezone/offset, unit, quality, entry method, provenance and schema version. Model missing, stale, invalid, estimated, user-entered and device-measured as distinct states; missing must never become zero. Define unit normalization, source precedence, duplicate detection, conflict handling and correction/audit metadata. Do not invent medical normal ranges or scoring formulas. For undefined metric ranges or algorithm requirements, define explicit pending configuration/decision states and document owner approval needed.

Acceptance: types are shared by UI and service layers; representative manual and device records round-trip without losing provenance; unit tests cover missing/stale/invalid/duplicate and source-conflict cases.
```

### Prompt 08 — Create API contracts and the service layer

**Scope:** Auth · profile · consent · health · devices · sync · notifications · AI · family · documents · export · support · deletion

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Create a typed service/API layer for every backend-dependent capability named in the specification. Define request/response DTOs, errors, authorization expectations, pagination, timestamps, idempotency keys, versioning and async operation states. Cover authentication, profile, consent, metrics, devices, synchronization, notifications, assistant, family sharing, documents, export, support and deletion. Inspect existing backend endpoints first; reuse documented contracts and do not fabricate production endpoints. If the backend is not available, define interfaces and clearly labeled mock adapters behind them, with a contract document listing the server work required. Standardize pending, processing, succeeded, failed, retryable and cancelled states; UI must not show success before authoritative confirmation.

Acceptance: UI components do not call raw network APIs directly; service interfaces are typed; errors are normalized; mock mode is explicit; contract gaps are documented rather than concealed.
```

### Prompt 09 — Implement secure session, consent and permission foundations

**Scope:** Authentication infrastructure · consent ledger · permissions · audit

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement the shared security foundation before connecting sensitive screens. Keep account terms consent, purpose-specific health/device/AI/notification/family consent, in-app permissions and native OS permissions as separate records. Support versioned grants, timestamps, source, purpose, scope and revocation. Build session storage using the platform's secure storage mechanism; never store secrets in plain local storage or client bundles. Enforce sensitive authorization on the server for every protected request, not only by hiding UI controls. Add session expiration/refresh handling, safe logout cleanup, rate-limit-aware auth errors and audit hooks for sensitive changes. If backend support is missing, create typed interfaces and mark server-side enforcement as a blocking integration requirement.

Acceptance: consent types cannot be accidentally conflated; revocation events can propagate to dependent features; secrets are not exposed in client code; security assumptions and missing backend controls are documented.
```

### Prompt 10 — Implement A-00 launch and A-01 welcome

**Scope:** A-00 · A-01

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement A-00 App Launch & Session Check and A-01 Welcome according to the screen specification. A-00 must distinguish new-user registration from returning-user login and must not claim a session was checked unless the auth service confirms it. Wire `start-signup` to the new-user welcome/onboarding route and `start-login` to phone entry according to the stored auth intent. A-01 must show the approved brand/value proposition and the intelligent, personal and private qualities, with primary `begin-onboarding`, secondary `start-login`, and a legal/privacy route to P-13. Keep the final appearance governed by approved UX/UI, not the HTML workbench. Handle loading and auth-service failure states.

Acceptance: both entry paths work; auth intent is preserved; legal navigation works; no false session-success message appears; routes are tested.
```

### Prompt 11 — Implement A-02 language selection and A-03 phone entry

**Scope:** A-02 · A-03

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement A-02 and A-03. A-02 must present Persian (RTL) and English (LTR), show the current selection and keep language separate from time zone/calendar. Wire `lang-fa`, `lang-en` and Continue to A-03. A-03 must collect the mobile number, normalize accepted formats, validate locally without revealing account existence, and request OTP via `send-otp`. Preserve the entered number when retrying or navigating back. Show inline errors, pending state, cooldown/retry information from the auth service and a generic response that does not reveal whether an account exists. The secondary back route returns to A-01.

Acceptance: valid/invalid number tests pass; no account enumeration is possible from UI responses; locale choice persists only after confirmed save; OTP request errors remain recoverable.
```

### Prompt 12 — Implement A-04 OTP verification

**Scope:** A-04

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement the six-digit OTP verification screen. Provide six individually accessible digit inputs with auto-advance, backspace navigation, paste support where the platform permits, and a clear announced error state. Wire `verify-otp`, `resend-otp` and the change-number route to A-03. Route successful verification based on the stored authentication intent: a new user continues to A-05; a returning user goes to the authorized dashboard or required profile-completion step. Apply server-provided expiration, resend cooldown and attempt limits. The fixed `123456` value may exist only in an isolated development fixture; it must never ship in production. Do not create a session before server verification.

Acceptance: valid, wrong, expired, incomplete, replayed and rate-limited OTP cases are tested; input is preserved on recoverable failures; real session is created only after authoritative verification.
```

### Prompt 13 — Implement A-05 consent and data-permission choices

**Scope:** A-05

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement A-05 with separate required account terms and optional health, device/platform, AI, notification and family-sharing consent cards. Show purpose, scope, required/optional status, current version and a way to open full legal text at P-13. Wire `save-consents` to persist each decision independently in the consent ledger; declining an optional item must not block core onboarding. Record consent version, purpose, timestamp, source and later revocation. Do not treat consent as equivalent to a native OS permission or an in-app permission. If server persistence fails, retain pending state and do not falsely show that choices were saved.

Acceptance: each consent can be opted in/out independently; required terms behave as specified; consent is auditable and versioned; failure/retry and revocation cases are tested.
```

### Prompt 14 — Implement A-06 basic profile and A-07 health baseline

**Scope:** A-06 · A-07

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement A-06 and A-07. A-06 collects display name, optional birth date and optional sex/prefer-not-to-say through `profileName`, `profileBirth`, `profileSex` and `save-profile`; optional fields can be skipped. A-07 collects optional height (cm), weight (kg) and self-reported conditions through `baselineHeight`, `baselineWeight`, `condHeart`, `condSleep`, `condDiabetes`, `condOther` and `save-baseline`. Validate formats and plausible input structure without inventing clinical thresholds. Store the entry method and provenance, preserve units and distinguish omitted values from zero. Continue routes must match A-07/A-08. Show saved status only after persistence confirmation.

Acceptance: save and skip paths work; invalid values receive inline feedback; missing values remain missing; profile and baseline records are stored separately and tested.
```

### Prompt 15 — Implement A-08 permissions primer and A-09 device introduction

**Scope:** A-08 · A-09 · DVC-01 · DVC-03

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement A-08 as an explanation and selection step for health, activity, notifications and optional location permissions. Wire `primerHealth`, `primerActivity`, `permNotifications`, `permLocation` and `grant-primer`. Request native OS permissions through the platform adapter only after the user understands the purpose; record actual OS outcomes separately from in-app choices. A declined optional permission must not trap onboarding. Implement A-09 with routes to DVC-03 (health platform permissions) and DVC-01 (add device), plus Continue to A-10. Clearly distinguish device pairing from permission grant and from successful data sync.

Acceptance: permission-denied and limited-access cases remain usable; OS prompts are native, not simulated in production; device setup can be skipped; navigation matches the specification.
```

### Prompt 16 — Implement A-10 initial data readiness and A-11 onboarding completion

**Scope:** A-10 · A-11

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement A-10 readiness checks for source connection, granted permission and validated data quality using `checkSource`, `checkPermission`, `checkQuality` and `check-initial-data`. A connection alone must not count as a valid data source. Require source, timestamp, unit and quality validation before enabling any score or insight. Implement A-11 as a completion summary and route to H-00. Users must be able to complete onboarding with no device or insufficient data; the dashboard must then show clear empty/insufficient-data states instead of zeros or fabricated metrics. Summarize actual consent, profile and connection status without leaking sensitive details.

Acceptance: no-device, denied-permission, stale-data and valid-source paths pass; no score is calculated from unvalidated data; onboarding completion is server-confirmed where applicable.
```

### Prompt 17 — Implement H-00 home dashboard

**Scope:** H-00

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement H-00 as the primary daily dashboard. Display the health-data sufficiency/freshness state before presenting metrics. Show Health Score and Readiness only when an approved algorithm and sufficient valid data exist; otherwise show “not available/insufficient data” and explain why. Add the specified metric entry points for sleep, heart rate, activity and recovery, plus links to H-01, H-02, H-03, H-06, H-07, H-04, S-00 and the gated SOS preview. Use the underlying source timestamps and units. Never use demo values as real user data and never display missing as zero.

Acceptance: empty, partial, stale and valid-data dashboard states are implemented; all destinations resolve; fabricated score/insight values are absent from production; dashboard query and state are tested.
```

### Prompt 18 — Implement H-01 daily brief, H-02 insight detail and H-03 recommendation detail

**Scope:** H-01 · H-02 · H-03

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement the daily brief and its detail/action pages. H-01 summarizes only eligible data and links to relevant metric details, H-06 freshness, H-02 insight evidence, H-03 recommendation and AI-01. H-02 must explain the evidence behind an insight, including contributing metric, source, timestamp, quality, baseline and algorithm version where applicable; show uncertainty and data limitations. H-03 must support `recommend-done`, `recommend-later` and `recommend-dismiss`, with persisted action status and optional AI-06 follow-up. Do not present correlations as causation or medical diagnosis. If a recommendation policy is not approved, render it disabled or clearly unavailable.

Acceptance: source/evidence traceability is visible; recommendation state survives reload; stale/insufficient data limits analysis; all back and deep-link paths work.
```

### Prompt 19 — Implement H-04 notification center and H-05 notification detail

**Scope:** H-04 · H-05

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement H-04 with notification filtering and a list keyed by unique notification IDs. Wire `notificationFilter` and `open-notification`; selecting a notification must pass its exact ID to H-05. Implement H-05 to load and display that exact notification's title, body, type, severity, created time, read/acknowledged/resolved status and authorized destination. Wire `ack-notification`; update only the selected item, never always the first notification. Deep links must re-check authorization at destination. Support empty, unread, old and unavailable states. An old notification must not be presented as evidence that the underlying health condition is still active.

Acceptance: selecting any list item opens its own details; acknowledgment updates only that record; filtering and unread states are correct; unauthorized deep links are rejected and tested.
```

### Prompt 20 — Implement H-06 data freshness and H-07 quick health log

**Scope:** H-06 · H-07

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement H-06 to show each source's connection state, last observed/received timestamps, freshness, quality and synchronization status, with routes to P-04, P-05, DVC-04 and DVC-05. Wire `sync-now` to the real sync service and show pending/success/failure only from confirmed results. Implement H-07 quick logging with `quickType`, `quickValue`, `quickNote`, `quickTime` and `save-quick`; validate by selected measurement type, preserve unit/timezone/provenance, and return to H-00. Do not silently convert units or infer a source. Manual entries must remain distinguishable from device readings.

Acceptance: sync offline/failed/success states are accurate; quick log validates type-specific inputs; source, unit and time survive storage; no false sync success appears.
```

### Prompt 21 — Implement S-00 health overview

**Scope:** S-00

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement S-00 as the health module landing page. Organize the metric destinations exactly as specified: S-01 Health Score, S-02 Readiness, S-04 heart rate, S-05 sleep, S-06 activity, S-07 recovery, S-08 blood pressure, S-09 glucose, S-10 SpO2, S-11 symptoms, S-13 medications, S-15 timeline and S-16 health record. Show S-03 only as gated/unapproved. Include H-07 quick entry. Each displayed metric must expose value, unit, source, observed/received time, data quality and freshness where available. Apply per-metric data sufficiency rules; do not display empty values as zero.

Acceptance: all metric destinations resolve; unsupported or insufficient measures show explicit unavailable states; manual/device origins remain distinguishable; the screen works with no health data.
```

### Prompt 22 — Implement S-01 score, S-02 readiness and gated S-03 SORA

**Scope:** S-01 · S-02 · S-03

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement detail pages for Health Score and Readiness using only approved formulas, population definitions, exclusions, data coverage and versioned algorithm outputs. If any formula or clinical/product approval is missing, show the score as unavailable with the reason; do not create a substitute formula. S-01 should expose data coverage, contributing signals, freshness, source and a route to H-06/S-15/AI-01. S-02 should explain its approved contributing factors and route to S-05/S-06/S-07. Keep S-03 SORA disabled/gated with its reason, links to P-13/P-11 and a safe return to S-00. No prediction or clinical claim may be activated without evidence and approval.

Acceptance: no unapproved score is computed or shown; algorithm version and evidence can be traced; SORA remains inaccessible as an active feature until explicit approval.
```

### Prompt 23 — Implement S-04 heart rate and S-05 sleep

**Scope:** S-04 · S-05

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement heart-rate and sleep detail screens. Display the latest valid measurement/summary, trend over the supported time range, unit, source/device, observed and received timestamps, freshness, quality and gaps. Include links to DVC-04, H-06, S-15 and AI-01 as specified. Keep source-specific sampling limitations visible; do not imply continuous measurement if the source is intermittent. Do not invent clinical thresholds, sleep-stage interpretation or alerts. Handle no data, stale data, conflicting sources and unsupported device states. Use shared chart components and accessible text summaries so information is not chart-only.

Acceptance: metric values and trend derive from persisted records; source/time/unit are shown; stale and missing states are distinct; screen reader text explains chart trends.
```

### Prompt 24 — Implement S-06 activity and S-07 recovery

**Scope:** S-06 · S-07

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement activity and recovery details. S-06 must distinguish device-measured, platform-imported and user-entered activity; show supported units, time window, source, freshness and duplicate-handling status. S-07 must display only approved recovery information and explain data sufficiency; if the recovery model or thresholds are not approved, show an unavailable/gated state rather than calculating a speculative score. Preserve routes to S-05/S-06 and metric source pages. Do not infer activity from unsupported device data or label estimates as measured values.

Acceptance: activity source/method is visible; duplicates are not double-counted; recovery is gated until its calculation is approved; empty/stale/conflict states are tested.
```

### Prompt 25 — Implement S-08 blood pressure and S-09 glucose entry

**Scope:** S-08 · S-09

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement manual blood-pressure and blood-glucose entry. S-08 fields are `bpSys`, `bpDia`, `bpTime`, `bpSource` with `save-bp`; S-09 fields are `glucoseValue`, `glucoseUnit`, `glucoseContext`, `glucoseTime` with `save-glucose`. Preserve selected source, unit, context, date/time and timezone in saved records. Validate required numeric structure, permitted unit values and systolic/diastolic relationship without inventing diagnostic categories or thresholds. Show inline errors and preserve prior input on failure. Manual entry must be labeled as user-entered, not device-measured.

Acceptance: valid/invalid and boundary-format inputs are tested; all fields persist; units/source/context are not discarded; no medical interpretation is generated from unapproved thresholds.
```

### Prompt 26 — Implement S-10 SpO2 and S-11 symptom list

**Scope:** S-10 · S-11

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement S-10 blood oxygen detail and S-11 symptom list. SpO2 must show the reading, unit, source, measurement time, freshness and quality only when available; route to device details and timeline. Do not invent normal/abnormal thresholds or issue unsupported medical assurances. S-11 lists symptom records with date/time, status and source, supports empty state and routes to S-12 for entry. Ensure symptom list items are keyed by stable record IDs and can open the correct record details if supported by the source specification. Preserve existing records and show loading/error states.

Acceptance: SpO2 provenance is visible and clinical thresholds are not fabricated; symptom items are stable and correctly ordered; no-data and loading/error paths work.
```

### Prompt 27 — Implement S-12 symptom entry with safety handling

**Scope:** S-12

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement S-12 using `symptomType`, `symptomSeverity`, `symptomTime`, `symptomNote` and `save-symptom`. Validate required fields, date/time and allowed severity options from the source specification. Save symptom data as self-reported and preserve provenance. Add a clinically reviewed red-flag policy only if an approved policy already exists in the repository; do not ask the language model to invent triage. If a red-flag policy is unavailable, surface a clearly bounded safety notice approved by the product owner and record the missing clinical review as a blocker. Support edit/cancel/back to S-11 without losing valid drafts.

Acceptance: invalid entries do not save; data is marked self-reported; urgent-risk behavior is not improvised; errors and save status are explicit.
```

### Prompt 28 — Implement S-13 medication list and S-14 medication entry/reminders

**Scope:** S-13 · S-14

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement S-13 as a list of user-managed medication records and S-14 as the add/edit form. Fields: `medName`, `medDose`, `medSchedule`, `medStart`, `medEnd`, `medReminder`; submit with `save-medication`. Preserve medication name, dose as user-entered, schedule, date range and reminder preference. Do not recommend, calculate, change or validate a dose against medical advice; do not create drug-interaction conclusions. Distinguish reminders from clinical instructions and explain that reminders do not confirm ingestion. Handle duplicate entries, editing, stopping and expired schedules only according to existing product rules.

Acceptance: all medication fields persist; reminders are clearly reminders only; no dosing advice is generated; list state reflects saved data and tests cover create/edit/stop.
```

### Prompt 29 — Implement S-15 health timeline and S-16 health record

**Scope:** S-15 · S-16

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement a unified, filterable health timeline and health record hub. S-15 should combine events with stable IDs and preserve event type, observed time, received time, source, unit and status; provide links to S-11, S-00 and S-16. S-16 should present the user's structured record and routes to S-17 report upload, S-11 symptoms, S-13 medications, S-15 timeline and S-18 report review. Keep original documents, extracted drafts and user-approved structured records distinct. Support pagination/large histories if required by the existing backend. Avoid duplicating events from overlapping sources.

Acceptance: timeline ordering and filters are deterministic; source and provenance survive; duplicate events are handled; links open the correct record/module.
```

### Prompt 30 — Implement S-17 report upload and S-18 report preview/approval

**Scope:** S-17 · S-18

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement secure report selection/upload and review. S-17 uses `reportFile`, `open-report-preview` and navigation to S-16. Validate file extension, actual MIME type, size and ownership; upload through a secure service with progress, cancellation and retry-safe idempotency. Scan uploaded files server-side. S-18 must display extracted information as an unapproved draft, confidence/provenance and a comparison with the original. Only `confirm-report` after explicit user approval may commit extracted values; incomplete extraction remains a draft. Preserve original file separately from extracted and approved records.

Acceptance: invalid/unsafe/oversized files are rejected; upload status is authoritative; OCR/extraction is never auto-committed; approval and cancellation are auditable.
```

### Prompt 31 — Implement S-19 report sharing and revocation

**Scope:** S-19

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement report sharing with explicit category/scope, recipient and expiry. Fields: `shareSleep`, `shareActivity`, `shareHeart`, `shareAlerts`, `shareDuration`, `shareRecipient`; actions: `create-share` and `revoke-share`. Require a recipient and at least one selected category, validate duration against configured policy and display exactly what will be shared before confirmation. Use expiring, revocable server-issued tokens or an equivalent secure sharing mechanism; never expose permanent public URLs. On revoke, invalidate access and dependent caches. Display pending, active, expired, revoked and failed states distinctly.

Acceptance: unauthorized users cannot access the report; revocation takes effect server-side; expiry and recipient scope are enforced; no success is shown without server confirmation.
```

### Prompt 32 — Implement AI-00 assistant home and AI-01 conversation

**Scope:** AI-00 · AI-01

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement the local AI assistant home and conversation. AI-00 provides suggested prompts and routes to AI-03 permissions, AI-04 history, AI-05 memory and AI-01 chat. AI-01 must show local-model availability, permission state, conversation messages, input `chatInput`, `send-chat` and `stop-chat`. Use the actual local inference service if present; do not silently call a cloud AI API because the product requirement is local-first. If the model/runtime is unavailable, preserve the user's prompt and clearly explain the limitation. Personal retrieval must be blocked without purpose-specific consent. Add safe response handling for medical diagnosis, prescriptions and urgent symptoms.

Acceptance: prompt is preserved on failure; model status is truthful; no unauthorized personal data is retrieved; stop/cancel works; no cloud fallback occurs without explicit product approval.
```

### Prompt 33 — Implement AI-02 evidence and AI-03 data permissions

**Scope:** AI-02 · AI-03

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement AI-02 to explain how an assistant answer was formed: supporting data categories, source, timestamps, freshness, quality, uncertainty, model/prompt version and relevant limitations. Never fabricate citations or evidence. Implement AI-03 with category-level toggles for sleep, heart, activity, symptoms, medications and files using `aiSleep`, `aiHeart`, `aiActivity`, `aiSymptoms`, `aiMedications`, `aiFiles` and `save-ai-permissions`. Enforce filtering before retrieval, not merely after answer generation. Permission revocation must invalidate applicable retrieval caches and stop future access. General answers may remain available where permitted, but must not imply personal analysis.

Acceptance: evidence maps to real accessible records; every category is independently controllable; retrieval is authorization-filtered before inference; revoke/cache behavior is tested.
```

### Prompt 34 — Implement AI-04 history, AI-05 memory and AI-06 follow-up

**Scope:** AI-04 · AI-05 · AI-06

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement AI-04 conversation history with correct ownership, pagination and deletion behavior. Implement AI-05 memory control with `memoryEnabled` and `save-memory`; memory must be opt-in, visible, purpose-limited and deletable. A disabled or revoked memory must not be used for future responses, and dependent cache/context must be invalidated. Implement AI-06 follow-up fields `followupTitle`, `followupDate`, `followupTime`, `followupChannel`, `followupConsent` and action `save-followup`. Create a reminder only with explicit consent and a supported notification channel. Do not imply the assistant can monitor continuously unless a separately approved service does so.

Acceptance: history respects user boundaries; memory off means no memory retrieval; delete/revoke works; follow-up reminders are consented and reflect actual scheduler status.
```

### Prompt 35 — Implement F-00 family overview, F-01 group creation and F-02 invitations

**Scope:** F-00 · F-01 · F-02

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement family overview, group creation and invitation. F-00 shows membership, pending invitations and routes to F-01, F-02, F-06 and F-07. F-01 collects `familyName` and uses `create-family`. F-02 collects `invitePhone` and `inviteChannel` and uses `create-invite`. Invitations must use server-generated single-use tokens with expiry and must not share health data automatically. Establish owner/member roles and ensure a family group without accepted members is a valid state. Avoid exposing whether a phone number has an unrelated TEMPO account.

Acceptance: group/invite state is server-confirmed; duplicate/expired invitation errors are handled; invitee data is not shared until separate consent is granted.
```

### Prompt 36 — Implement F-03 invitation response and F-04 member details

**Scope:** F-03 · F-04

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement F-03 invitation acceptance/decline and F-04 member detail. F-03 must validate invitation token, expiry and invitee identity before allowing `accept-invite` or `decline-invite`; acceptance grants membership only, not access to health categories. F-04 displays membership role, invite state, permitted sharing scope and relevant audit/status information. Provide routes to F-05 sharing permissions, F-06 family alerts and F-07 access management. Prevent unauthorized access to another family's member records and handle expired, revoked, already-used and mismatched invitations clearly.

Acceptance: accept/decline is idempotent; invalid or expired tokens do not grant access; membership and data sharing are distinct; member details are permission-checked server-side.
```

### Prompt 37 — Implement F-05 family sharing permissions and F-06 family alerts

**Scope:** F-05 · F-06

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement category-scoped sharing controls and family alerts. F-05 uses `shareSleep`, `shareActivity`, `shareHeart`, `shareAlerts`, `familyDuration` and `save-family-sharing`. Require explicit selection of data categories and duration; default all categories off. F-06 uses `familyAlertToggle` and `save-family-alerts`; alerts may only be generated from data the owner explicitly authorized and from approved rules. Distinguish family membership, data permission and alert permission. Display who can see what, for how long, and the current status. Do not assume accepting an invite grants consent.

Acceptance: default sharing is off; each scope/duration is enforced server-side; alerts follow the saved scope; changes and consent are auditable.
```

### Prompt 38 — Implement F-07 family access management and revocation

**Scope:** F-07

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement member access management, immediate revocation and leave-group behavior. Show current members, each member's role, granted categories, duration, pending requests and revocation status. Wire `revoke-family` and `leave-family`. Revocation must invalidate active share tokens and relevant cached access, and be enforced on every subsequent sensitive API request. Leaving a group must not delete the user's own health records. Confirm destructive permission changes and show authoritative server status. Provide an audit history appropriate to the user's role without exposing unrelated private information.

Acceptance: revoked members lose access immediately according to server policy; cache/token invalidation is tested; leaving a group does not delete owner records; unauthorized roles cannot manage access.
```

### Prompt 39 — Implement DVC-00 device center and DVC-01 source selection

**Scope:** DVC-00 · DVC-01

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement DVC-00 as the device/source hub and DVC-01 as the add-source selection page. Show connected, disconnected, pending, unsupported and error states distinctly. DVC-01 collects `deviceType`, `deviceBrand` and `deviceModel` and routes to DVC-02 only when the exact combination exists in an approved compatibility matrix. Do not infer compatibility from a brand name or sample prototype entry. Provide platform-health source options only when supported by the target OS. Link to device detail, sync history and troubleshooting from DVC-00. Keep permission, pairing and successful sync as separate statuses.

Acceptance: unsupported models cannot appear connected; source catalog has version/test metadata; route and empty states work; compatibility decisions are not invented.
```

### Prompt 40 — Implement DVC-02 discovery/pairing and DVC-03 platform permissions

**Scope:** DVC-02 · DVC-03

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement DVC-02 scanning/pairing via native platform/vendor adapters using `scan-device` and `stop-scan`. Provide explicit scanning, found, pairing, connected, timed-out, denied and failed states. DVC-03 manages health/activity/Bluetooth permissions using `permHealth`, `permActivity`, `permBluetooth` and `apply-device-permissions`. The UI must display actual OS permission results and explain how to recover from denial. Do not simulate successful pairing in production. A successful pairing does not mean valid health data has been received; data validation is a separate step.

Acceptance: scanning can start/stop safely; permission denial is recoverable; only compatible verified devices reach connected state; native outcomes drive UI state.
```

### Prompt 41 — Implement DVC-04 device details, DVC-05 sync history and DVC-06 troubleshooting

**Scope:** DVC-04 · DVC-05 · DVC-06

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement device details with actual device/source ID, model, granted scope, connection state, last sync and supported capabilities. Wire `sync-now` and `remove-device`; require confirmation before removal and handle queued work safely. DVC-05 shows sync runs with start/end time, result, records processed, duplicates, skipped data and errors. DVC-06 offers diagnostic status and recovery routes to P-05, DVC-03, DVC-02 and DVC-01; wire `retry-device`. Use retry/backoff and idempotency. Never label a sync successful if no authoritative sync result exists.

Acceptance: sync history is traceable; retry does not duplicate records; removal handles authorization and pending jobs; troubleshooting reflects real error codes and permitted recovery actions.
```

### Prompt 42 — Implement P-00 profile hub, P-01 personal details and P-02 health profile

**Scope:** P-00 · P-01 · P-02

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement P-00 profile/settings landing page with links to all specified settings and account destinations. Implement P-01 personal details with `editName`, `editBirth`, `save-personal`; implement P-02 health profile with `editHeight`, `editWeight`, `save-health-profile` and links to S-11/A-07 as specified. Validate formats, preserve optionality and show save status only after persistence confirmation. Keep personal identity information separate from health profile fields. Include account deletion/export/subscription only as routes to their dedicated pages, not as shortcuts that bypass confirmation.

Acceptance: each profile section saves independently; invalid values are rejected inline; missing values remain missing; all P-00 routes are correct.
```

### Prompt 43 — Implement P-03 notification preferences, P-04 privacy center and P-05 permissions

**Scope:** P-03 · P-04 · P-05

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement P-03 toggles `prefBrief`, `prefInsight`, `prefDevice`, `prefFamily`, `prefReminder` and `save-notifications`. Implement P-04 as a privacy overview with routes to P-05, AI-03, F-07, P-13, P-09 and P-10. Implement P-05 with separate management of health, activity, Bluetooth, notifications, location, AI and family permissions via the specified `perm*Manager` controls and `save-permissions`. Distinguish native OS permission state from in-app grant and consent. Revocation must propagate to dependent AI retrieval, family sharing, memory, caches and processors.

Acceptance: settings persist; every permission scope is independently manageable; revocation propagates beyond the UI; OS-level actions explain when the user must open device settings.
```

### Prompt 44 — Implement P-06 security, P-07 locale and P-08 accessibility settings

**Scope:** P-06 · P-07 · P-08

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement P-06 security/session settings including `appLock`, `revoke-sessions` and the secure re-authentication route. Implement P-07 with `languageSelect`, `timezoneSelect`, `calendarSelect` and `save-locale`; keep these preferences independent. Implement P-08 with `themeSelect`, `textSizeSelect`, `reduceMotion` and `save-appearance`. Ensure focus order, touch targets, screen-reader labels, contrast, text scaling, reduced-motion behavior and RTL/LTR work together. Never claim another session was revoked until the server confirms it.

Acceptance: locale preferences do not change each other; appearance and accessibility settings apply consistently; session revoke is authoritative and tested; accessibility checks cover both directions and larger text.
```

### Prompt 45 — Implement P-09 export, P-10 account deletion and P-15 logout

**Scope:** P-09 · P-10 · P-15

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement three separate account operations. P-09 lets the user choose export categories (`exportProfile`, `exportHealth`, `exportDevices`, `exportFamily`, `exportAI`), `exportFormat`, `exportPeriod` and `create-export`; show processing and download status from the export service. P-10 provides a clear deletion explanation, relevant export/family/session routes, `deleteAcknowledge` and `request-delete`; support re-authentication, pending status and receipt. P-15 confirms logout via `confirm-logout`. Logout must terminate the current session and clear sensitive local cache but must not delete account records. Deletion must follow the approved retention policy and not be represented as instant if processing is pending.

Acceptance: export ownership and expiry are enforced; deletion is a tracked server workflow; logout and deletion are not conflated; cancellation does not trigger a destructive operation.
```

### Prompt 46 — Implement P-11 help, P-12 support, P-13 legal hub and P-14 plan placeholder

**Scope:** P-11 · P-12 · P-13 · P-14

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement P-11 help links to onboarding, device troubleshooting, health overview, privacy, assistant and support. Implement P-12 fields `supportSubject`, `supportCategory`, `supportBody`, `supportConsent` and action `create-ticket`, with attachment/privacy rules if attachments exist in the repository. Implement P-13 as a versioned hub for terms, privacy, consent, disclaimers and legal resources. The specification notes that some P-13 rows currently route back to P-13; do not leave dead self-loops—create a clear resource-detail behavior or document the exact owner decision required before coding. Implement P-14 only as a plan/subscription information placeholder; pricing, payment, entitlements and purchase flow are undefined and must not be fabricated.

Acceptance: help/support routes work; ticket creation is confirmed by the support service; legal documents are versioned and navigable; subscription remains non-purchasable until pricing/entitlements are approved.
```

### Prompt 47 — Implement gated SOS-00 and SOS-01 preview only

**Scope:** SOS-00 · SOS-01

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement SOS-00 and SOS-01 strictly as preview/test screens. Display a high-visibility statement that no real call, SMS, push, location or emergency dispatch is sent. Provide routes to trusted-contact management F-07 and permission management P-05. `start-sos` must remain disabled unless separate clinical, legal, technical and operational approvals plus end-to-end channel delivery tests are recorded. SOS-01 must show the precise test status, whether anything was actually sent, and support `cancel-sos` only for the applicable test/approved request. Never show “sent” or “delivered” without a real delivery receipt. Include offline and missing-permission states without implying emergency coverage.

Acceptance: default production state is disabled/preview-only; no test action contacts real people; status labels are truthful; no false delivery success is possible.
```

### Prompt 48 — Complete cross-cutting privacy, security and consent enforcement

**Scope:** All modules · all protected actions

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Perform a cross-module security implementation pass. Map personal and health data flows across onboarding, metrics, local AI retrieval/memory, family sharing, reports, export, support, logs, caches, backups and account deletion. Verify server-side authorization on every sensitive API and enforce role/scope checks before data retrieval. Confirm encryption in transit and at rest where supported, secure key storage, no secrets in client bundles, signed/short-lived file links, file ownership checks, IDOR protection, audit events and safe logging that avoids unnecessary health details. Ensure consent/permission revoke invalidates relevant AI, family, memory and cache access. Record unresolved retention/deletion exceptions and security review needs; do not invent legal retention periods.

Acceptance: security tests cover unauthorized access, revoked scope, cross-user object access and session changes; threat/data-flow notes are updated; all unresolved issues are explicit release blockers.
```

### Prompt 49 — Harden offline reliability, observability and startup operations

**Scope:** Cross-cutting reliability · local AI · device sync · metrics · operations

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Implement the reliability and operational foundations supported by the repository: offline-aware UI, durable retry queues, backoff, checkpoints, idempotency for sync/upload/invite/share/export operations, duplicate handling, conflict reporting, safe cache invalidation and schema/API version strategy. Add privacy-minimizing telemetry for crashes, OTP delivery failures, sync failures, export/deletion backlog, device errors and AI safety events without logging message contents or unnecessary health data. Add feature flags and rollback controls for gated capabilities. Document operational owners/SLOs as decisions requiring team approval rather than inventing values. Also create a startup-readiness checklist covering intended use/MVP scope, clinical reviewer, scoring evidence, device compatibility matrix, local model evaluation, pricing/unit economics, support SLA and market regulatory review.

Acceptance: retries are safe and observable; events contain minimal non-sensitive metadata; gated features can be disabled remotely/configurably; all owner-dependent launch decisions are recorded.
```

### Prompt 50 — Run full TEMPO regression, end-to-end and release-readiness review

**Scope:** All 80 screens · 12 flows · 48 QA cases · accessibility · release gates

```text
Read and follow the repository engineering rules and TEMPO project instructions first. Execute only this numbered prompt. Inspect before editing and keep changes minimal. Source order: approved UX/UI for appearance; v3.1 screen specification for behavior; v3 HTML for interaction reference only; v3 JSON for identifiers. Preserve every Screen ID, Flow ID and Action ID. Never invent clinical, legal, pricing, device-compatibility or SOS decisions; never present mock behavior as production success. Add focused tests and report changes, results, blockers and the next step.

TASK:
Run a full integration pass across all 80 Screen IDs and each of these 12 user flows: UF-01, UF-02, UF-03, UF-04, UF-05, UF-06, UF-07, UF-08, UF-09, UF-10, UF-11 and UF-12. Execute the 48 QA cases in the v3.1 manifest and add regression coverage for notification identity, form-field persistence, permission revocation, offline retries, duplicate sync, report approval, export/delete, memory revocation and SOS gating. Test clean install, new-user onboarding, returning login, no-data user, stale/partial data, device connected/denied/unsupported, local AI unavailable, family invite without share consent, report upload/approval/share, logout and deletion. Verify Persian RTL, English LTR, screen readers, large text, reduced motion, low network and small/large devices. Do not waive failed tests or claim production readiness while backend integrations or owner decisions remain open. Produce a final test report and a blocker matrix.

Acceptance: test results are reproducible; every failed/blocked case is listed with owner and reason; IDs remain intact; builds are clean; release gates distinguish code-complete from clinically/legal/operational approved.
```
