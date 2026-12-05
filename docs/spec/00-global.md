**TEMPO  /  ENGINEERING SPECIFICATION  /  v3.1**

**TEMPO**

**FULL SCREEN-BY-SCREEN**
**DEVELOPER SPECIFICATION**

Product behavior • Content hierarchy • Controls • Navigation • Data • Validation • QA

Version 3.1  |  English companion to Functional Flow Reference v3.0
80 screens  |  393 controls  |  12 core flows  |  65 action IDs  |  48 QA acceptance cases

| **Purpose  **This document tells the implementation team what each TEMPO screen must show, which controls exist, what each control does, where navigation leads, and which data/validation rules apply. It is a functional specification, not the final visual UX/UI design. |
| --- |

Prepared from the exact TEMPO v3.0 clickable HTML and JSON handoff manifest
4 December 2026

# 1. How the Development Team Must Use This Package

| **Direct answer  **A developer can use this package to understand and implement the defined screen inventory, navigation, controls and interaction intent. It is not, by itself, a complete production build specification: the approved visual UX/UI, API contracts, database schema, device compatibility decisions and clinical/legal release gates must still be supplied or approved. |
| --- |

## Source-of-truth order

1. Approved final UX/UI design: visual layout, typography, colors, spacing, components, responsive behavior and final copy. This document does not lock the old HTML appearance.

2. This Screen-by-Screen Specification: semantic content on every screen, exact Screen IDs, control purpose, data fields, validation, action behavior and navigation mapping.

3. TEMPO v3.0 HTML prototype: runnable reference for the currently simulated flow and the visible control inventory.

4. TEMPO v3.0 JSON manifest: machine-readable registry of Screen IDs, Flow IDs, Action IDs, startup-readiness items and QA cases.

## Non-negotiable implementation rules

- Preserve every existing Screen ID, Flow ID and Action ID. Do not silently rename IDs when rebuilding the UX/UI.

- The old HTML layout is not the app design. Do not copy its desktop inspector panels, browser workbar or prototype-only tools into the mobile product.

- Every sensitive operation must be authorized by the backend. Hiding or disabling a UI control is not access control.

- Every health record must preserve source, observed time, received time, timezone/offset, unit, quality and provenance. Keep user-entered and device-measured records distinguishable.

- Missing data is not zero. Stale data is not fresh. Unverified or simulated data must be visibly identified.

- Consent, native OS permission and in-app permission are separate concepts. Revocation must propagate to AI retrieval, memory, family sharing, tokens and caches.

- Never show success before the backend/native integration confirms success. Async operations need loading, pending, succeeded, failed, retryable and cancelled states.

- Do not activate SORA, clinical claims, diagnosis/treatment behavior or operational SOS until the specific release gates are approved.

## What this document deliberately does not invent

- Final colors, dimensions, typography, component styling or final screen layout. These come from the redesigned UX/UI.

- Health Score, Readiness or SORA formulas, medical thresholds, risk classifications or clinical interpretations.

- Exact API routes, database tables, authentication vendor, deployment topology or device SDK selection.

- Final legal text, retention periods, prices/subscription entitlements, support SLA, emergency numbers or SOS delivery channels.

- Claims that the product is fully local, medically validated, legally compliant or compatible with a device until implementation and verification prove it.

# 2. Global Application Shell and Navigation

## 2.1 Global components in the prototype

| **Component** | **Current prototype behavior** | **Production instruction** |
| --- | --- | --- |
| App header | Shows current screen title/subtitle, a notification shortcut and a profile shortcut. | Keep a consistent app-level header where appropriate. Notification shortcut maps to H-04; profile shortcut maps to P-00. Decide with UX/UI whether these shortcuts are hidden during unauthenticated onboarding. |
| Bottom navigation | Five destinations: Home, Health, Assistant, Family and Profile. It appears after the relevant authenticated sections are entered. | Preserve the five semantic destinations. Map Home→H-00, Health→S-00, Assistant→AI-00, Family→F-00, Profile→P-00. Do not place onboarding in the authenticated tab bar. |
| Developer workbar | Back, state-test and reset/export tools. | Prototype-only. Do not ship prototype QA controls or the desktop workbar in the consumer app. |
| Left screen map / right inspector | Lists every Screen ID, flow, state control, QA and readiness detail. | Developer documentation only. It must not appear in the production app. |
| Toast / modal | Shows simulated status feedback and confirmations. | Use accessible, localized feedback. Confirm destructive operations; announce success only after confirmed backend response. |
| Demo-data marker | Identifies illustrative health values. | Keep a demo marker in demo/sandbox builds only. Production must never mix fixture values with real health data. |

## 2.2 Main navigation mapping

| **Tab** | **Root Screen ID** | **Destination** | **Screens grouped under destination** |
| --- | --- | --- | --- |
| Home | H-00 | Home Dashboard | H-00 to H-07 |
| Health | S-00 | Health Overview | S-00 to S-19 |
| Assistant | AI-00 | Assistant Home | AI-00 to AI-06 |
| Family | F-00 | Family Overview | F-00 to F-07 |
| Profile | P-00 | Profile & Settings | P-00 to P-15; DVC-00 to DVC-06; SOS pages are sensitive routes, not a normal tab |

## 2.3 Shared state vocabulary

| **State** | **Display requirement** |
| --- | --- |
| Loading / Pending | Show progress and prevent duplicate submission while an operation is unresolved. |
| Empty | Explain what is missing and provide a safe next action. Do not show zero for missing data. |
| Error | Explain what failed, whether the action may have completed, and how to recover. |
| Offline | Clearly identify locally available vs server-confirmed state. Queue/retry only when safe. |
| Permission denied | Explain which feature is limited and how to grant access; do not loop the user through prompts. |
| Stale | Show last observed/received time and limit data-dependent scoring/insights according to metric policy. |
| Partial success | List what succeeded and failed; do not flatten mixed results into a generic success message. |
| Draft / unapproved | Keep extracted/imported health data out of the authoritative record until user confirmation. |
| Revoked / expired | Stop future access and invalidate related tokens/caches; show pending state if revocation is not yet confirmed. |
| Model unavailable | Preserve the prompt, explain that no personal analysis was produced and offer a safe retry path. |

# 3. Complete Screen Map

| **Screen ID** | **English screen name** | **Module** |
| --- | --- | --- |
| A-00 | App Launch & Session Check | Onboarding & Authentication |
| A-01 | Welcome | Onboarding & Authentication |
| A-02 | Language Selection | Onboarding & Authentication |
| A-03 | Mobile Number Entry | Onboarding & Authentication |
| A-04 | OTP Verification | Onboarding & Authentication |
| A-05 | Consents & Data Permissions | Onboarding & Authentication |
| A-06 | Basic Profile Details | Onboarding & Authentication |
| A-07 | Health Baseline | Onboarding & Authentication |
| A-08 | Permissions Primer | Onboarding & Authentication |
| A-09 | Device Connection Introduction | Onboarding & Authentication |
| A-10 | Initial Data Readiness Check | Onboarding & Authentication |
| A-11 | Onboarding Complete | Onboarding & Authentication |
| H-00 | Home Dashboard | Home, Daily Brief & Notifications |
| H-01 | Daily Brief | Home, Daily Brief & Notifications |
| H-02 | Insight Detail | Home, Daily Brief & Notifications |
| H-03 | Recommendation Detail | Home, Daily Brief & Notifications |
| H-04 | Notification Center | Home, Daily Brief & Notifications |
| H-05 | Notification Detail | Home, Daily Brief & Notifications |
| H-06 | Data Freshness & Source Status | Home, Daily Brief & Notifications |
| H-07 | Quick Health Log | Home, Daily Brief & Notifications |
| S-00 | Health Overview | Health Data & Medical Record |
| S-01 | Health Score Detail | Health Data & Medical Record |
| S-02 | Readiness Detail | Health Data & Medical Record |
| S-03 | SORA - Gated / Not Approved | Health Data & Medical Record |
| S-04 | Heart Rate | Health Data & Medical Record |
| S-05 | Sleep | Health Data & Medical Record |
| S-06 | Activity | Health Data & Medical Record |
| S-07 | Recovery | Health Data & Medical Record |
| S-08 | Blood Pressure Entry | Health Data & Medical Record |
| S-09 | Blood Glucose Entry | Health Data & Medical Record |
| S-10 | Blood Oxygen (SpO2) | Health Data & Medical Record |
| S-11 | Symptom List | Health Data & Medical Record |
| S-12 | Symptom Entry | Health Data & Medical Record |
| S-13 | Medication List | Health Data & Medical Record |
| S-14 | Medication Entry & Reminder | Health Data & Medical Record |
| S-15 | Health Timeline | Health Data & Medical Record |
| S-16 | Health Record | Health Data & Medical Record |
| S-17 | Report Upload | Health Data & Medical Record |
| S-18 | Report Preview & Approval | Health Data & Medical Record |
| S-19 | Report Sharing | Health Data & Medical Record |
| AI-00 | Assistant Home | Local AI Assistant |
| AI-01 | Assistant Conversation | Local AI Assistant |
| AI-02 | Answer Evidence & Explanation | Local AI Assistant |
| AI-03 | AI Data Permissions | Local AI Assistant |
| AI-04 | Conversation History | Local AI Assistant |
| AI-05 | Assistant Memory Controls | Local AI Assistant |
| AI-06 | Follow-up & Reminder | Local AI Assistant |
| F-00 | Family Overview | Family & Care |
| F-01 | Create Family Group | Family & Care |
| F-02 | Invite Family Member | Family & Care |
| F-03 | Accept or Decline Invitation | Family & Care |
| F-04 | Family Member Details | Family & Care |
| F-05 | Family Data Sharing Permissions | Family & Care |
| F-06 | Family Alerts | Family & Care |
| F-07 | Family Access Management & Revocation | Family & Care |
| DVC-00 | Device Center | Devices & Synchronization |
| DVC-01 | Add Device or Data Source | Devices & Synchronization |
| DVC-02 | Device Discovery & Pairing | Devices & Synchronization |
| DVC-03 | Health Platform Permissions | Devices & Synchronization |
| DVC-04 | Device Details | Devices & Synchronization |
| DVC-05 | Synchronization History | Devices & Synchronization |
| DVC-06 | Connection Troubleshooting | Devices & Synchronization |
| P-00 | Profile & Settings Home | Profile, Security & Settings |
| P-01 | Personal Details | Profile, Security & Settings |
| P-02 | Health Profile | Profile, Security & Settings |
| P-03 | Notification Preferences | Profile, Security & Settings |
| P-04 | Privacy Center | Profile, Security & Settings |
| P-05 | Permission Management | Profile, Security & Settings |
| P-06 | Security & Sessions | Profile, Security & Settings |
| P-07 | Language, Time Zone & Calendar | Profile, Security & Settings |
| P-08 | Appearance & Accessibility | Profile, Security & Settings |
| P-09 | Data Export | Profile, Security & Settings |
| P-10 | Account Deletion | Profile, Security & Settings |
| P-11 | Help Center | Profile, Security & Settings |
| P-12 | Support Request | Profile, Security & Settings |
| P-13 | About, Policies & Legal Documents | Profile, Security & Settings |
| P-14 | Subscription / Plan | Profile, Security & Settings |
| P-15 | Logout Confirmation | Profile, Security & Settings |
| SOS-00 | Emergency Help - Preview Only | Sensitive / Emergency Flows |
| SOS-01 | Emergency Request Test Status | Sensitive / Emergency Flows |

# 4. Screen-by-Screen Functional Specification

The display bullets below describe the semantic content order in the v3 prototype. The redesigned UX/UI may rearrange visual placement, but it must retain the same information, controls, IDs, destinations and behavior unless a product change is explicitly approved.

## 4.1 Onboarding & Authentication
