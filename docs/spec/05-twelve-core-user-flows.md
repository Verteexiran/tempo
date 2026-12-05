# 5. Twelve Core User Flows

Use these flow definitions to wire the screens together. The ordered screen list is the approved v3 flow map; branches must be implemented as real state transitions, not just visual changes.

## UF-01  |  App launch and authentication routing

**Start screen: **A-00 — App Launch & Session Check

**Screen path: **A-00 (App Launch & Session Check) → A-01 (Welcome) → A-03 (Mobile Number Entry) → A-04 (OTP Verification) → H-00 (Home Dashboard)

**Main steps**

**1. **Check app/version/session state.

**2. **Let the user choose new registration or returning-user login.

**3. **Collect and validate the mobile number.

**4. **Request and verify a time-limited OTP.

**5. **Create or restore the correct session and route the user.

**Branches / exceptions**

- New user → sign-up/onboarding route.

- Returning user → dashboard after OTP.

- Network/OTP failure → recoverable error; preserve input and apply retry limits.

**Completion criteria: **A valid server-issued session is active and the user lands on the correct destination.

**Dependencies: **Identity/Auth API, OTP provider, Rate limiting and abuse protection, Secure session storage

## UF-02  |  New-user registration and onboarding

**Start screen: **A-01 — Welcome

**Screen path: **A-01 (Welcome) → A-02 (Language Selection) → A-03 (Mobile Number Entry) → A-04 (OTP Verification) → A-05 (Consents & Data Permissions) → A-06 (Basic Profile Details) → A-07 (Health Baseline) → A-08 (Permissions Primer) → A-09 (Device Connection Introduction) → A-10 (Initial Data Readiness Check) → A-11 (Onboarding Complete)

**Main steps**

**1. **Explain product value and select language.

**2. **Verify the mobile number.

**3. **Present versioned, separate consents.

**4. **Collect minimum profile details and optional baseline.

**5. **Explain and request OS permissions.

**6. **Offer phone/wearable data-source setup or skip.

**7. **Check source, permission and data quality.

**8. **Complete onboarding and open a data-appropriate dashboard.

**Branches / exceptions**

- Optional permission declined → continue with reduced functionality.

- No device → dashboard with empty states.

- Insufficient/stale data → do not calculate scores or definitive insights.

**Completion criteria: **Onboarding completes and consent/permission history is auditable.

**Dependencies: **Consent ledger, Profile service, OS permission adapters, Device integration catalog

## UF-03  |  Returning-user login

**Start screen: **A-03 — Mobile Number Entry

**Screen path: **A-03 (Mobile Number Entry) → A-04 (OTP Verification) → H-00 (Home Dashboard)

**Main steps**

**1. **Enter mobile number.

**2. **Request and verify OTP.

**3. **Restore the account and current permission/session state.

**4. **Open the dashboard or a required profile-completion step.

**Branches / exceptions**

- Wrong/expired OTP → clear error and bounded retry.

- Blocked/recovery-needed account → secure support/recovery path.

- Unknown account → route safely without revealing account existence.

**Completion criteria: **A new secure session is issued; old permissions are not blindly inherited to a different device.

**Dependencies: **Auth API, OTP provider, Session/device registry, Account recovery

## UF-04  |  Daily dashboard review and action

**Start screen: **H-00 — Home Dashboard

**Screen path: **H-00 (Home Dashboard) → H-01 (Daily Brief) → H-02 (Insight Detail) → H-03 (Recommendation Detail) → H-06 (Data Freshness & Source Status) → H-07 (Quick Health Log) → S-00 (Health Overview) → AI-00 (Assistant Home)

**Main steps**

**1. **Show data sufficiency and freshness.

**2. **Display only metrics that meet data-quality rules.

**3. **Open insight detail and evidence.

**4. **Complete, defer or dismiss a recommendation; or create a quick log.

**5. **Return to the dashboard/report with updated action state.

**Branches / exceptions**

- No data → empty state plus connect/manual-entry path.

- Stale data → timestamp and limited analysis.

- Unsuitable recommendation → record feedback.

- Important notification → authorized deep link.

**Completion criteria: **Every insight is traceable to data/source/time/algorithm version; action state is persisted.

**Dependencies: **Metrics service, Score/insight engine, Notification service, Privacy-aware analytics

## UF-05  |  Health indicators and manual entry

**Start screen: **S-00 — Health Overview

**Screen path: **S-00 (Health Overview) → S-01 (Health Score Detail) → S-02 (Readiness Detail) → S-03 (SORA - Gated / Not Approved) → S-04 (Heart Rate) → S-05 (Sleep) → S-06 (Activity) → S-07 (Recovery) → S-08 (Blood Pressure Entry) → S-09 (Blood Glucose Entry) → S-10 (Blood Oxygen (SpO2)) → S-11 (Symptom List) → S-12 (Symptom Entry) → S-13 (Medication List) → S-14 (Medication Entry & Reminder) → S-15 (Health Timeline) → S-16 (Health Record)

**Main steps**

**1. **Open the health overview.

**2. **Review each metric with unit, source, timestamp and quality.

**3. **Enter manual measurements or view device-sourced values.

**4. **Review timeline and health record.

**5. **Correct/delete records under an auditable policy.

**Branches / exceptions**

- Invalid entry → inline error; no save.

- Manual and device sources remain distinguishable.

- Duplicate inputs → deduplicate without losing provenance.

- Unapproved SORA/recovery → disabled or unavailable.

**Completion criteria: **Every record is traceable and correctable; units and source type remain consistent.

**Dependencies: **Health data model, Unit normalization, Device/source adapters, Data-quality and deduplication engine

## UF-06  |  Local AI conversation and follow-up

**Start screen: **AI-00 — Assistant Home

**Screen path: **AI-00 (Assistant Home) → AI-01 (Assistant Conversation) → AI-02 (Answer Evidence & Explanation) → AI-03 (AI Data Permissions) → AI-04 (Conversation History) → AI-05 (Assistant Memory Controls) → AI-06 (Follow-up & Reminder)

**Main steps**

**1. **Check local-model availability.

**2. **Obtain purpose-specific, category-level data permission.

**3. **Receive the prompt and retrieve only authorized data.

**4. **Generate a response with evidence, timestamps and limitations.

**5. **Manage conversation history and memory.

**6. **Create consented follow-up reminders.

**Branches / exceptions**

- No permission → general answer or permission request; no personal retrieval.

- Model unavailable → preserve prompt and explain limitation.

- Insufficient/stale data → avoid definitive conclusions.

- High-risk medical prompt → safe fallback and appropriate escalation.

**Completion criteria: **No out-of-scope health data reaches model or memory; personal responses are auditable.

**Dependencies: **Local inference runtime, Permission-aware retrieval, Model/prompt registry, Safety evaluation/monitoring, Reminder scheduler

## UF-07  |  Device connection and synchronization

**Start screen: **DVC-00 — Device Center

**Screen path: **DVC-00 (Device Center) → DVC-01 (Add Device or Data Source) → DVC-02 (Device Discovery & Pairing) → DVC-03 (Health Platform Permissions) → DVC-04 (Device Details) → DVC-05 (Synchronization History) → DVC-06 (Connection Troubleshooting)

**Main steps**

**1. **Choose source type, brand and model.

**2. **Check the approved compatibility matrix.

**3. **Pair the device and request minimum permissions.

**4. **Verify device identity and sample data.

**5. **Run sync and persist a checkpoint.

**6. **Show result and recovery options.

**Branches / exceptions**

- Unsupported device → never show connected.

- Permission denied → limited access and settings guidance.

- Network loss → controlled queue/retry.

- Repeated sync → idempotent processing and deduplication.

**Completion criteria: **Source, device ID, last sync, granted scope and errors are visible and accurate.

**Dependencies: **OS Health APIs/vendor SDKs, Compatibility matrix, Sync queue/worker, Idempotency/checkpoint store

## UF-08  |  Family invitation and scoped sharing

**Start screen: **F-00 — Family Overview

**Screen path: **F-00 (Family Overview) → F-01 (Create Family Group) → F-02 (Invite Family Member) → F-03 (Accept or Decline Invitation) → F-04 (Family Member Details) → F-05 (Family Data Sharing Permissions) → F-06 (Family Alerts) → F-07 (Family Access Management & Revocation)

**Main steps**

**1. **Create a family group and define owner/roles.

**2. **Create invitation with single-use token and expiry.

**3. **Verify invitee identity and accept/decline.

**4. **Request separate consent for each data category.

**5. **Apply scope and duration.

**6. **Show access state and allow immediate revocation.

**Branches / exceptions**

- Expired/declined invitation → no membership grant.

- Accepted invite without consent → membership only, no health data shared.

- Revocation → token and cached access become ineffective.

**Completion criteria: **Member sees only the approved categories and duration; changes are audited.

**Dependencies: **Identity/invite service, RBAC/ABAC authorization, Consent ledger, Audit log/cache invalidation

## UF-09  |  Notifications and emergency-help route

**Start screen: **H-04 — Notification Center

**Screen path: **H-00 (Home Dashboard) → H-04 (Notification Center) → H-05 (Notification Detail) → H-06 (Data Freshness & Source Status) → SOS-00 (Emergency Help - Preview Only) → SOS-01 (Emergency Request Test Status)

**Main steps**

**1. **Create notification with unique ID/severity.

**2. **Open the exact notification and show its details.

**3. **Authorize any deep-link destination.

**4. **For a future emergency workflow, show verified contact/channel and actual delivery status.

**5. **Record delivery/failure and safe fallback.

**Branches / exceptions**

- Old notification → show age; do not assume underlying condition is active.

- Unauthorized destination → reject deep link.

- SOS offline/no permission → never claim sent; show approved manual alternative.

**Completion criteria: **Opened, acknowledged, resolved and delivered are distinct states; SOS remains gated until end-to-end approval.

**Dependencies: **Notification service, Deep-link authorization, Delivery receipts, Emergency contact/market policy

## UF-10  |  Health document upload, review and sharing

**Start screen: **S-16 — Health Record

**Screen path: **S-16 (Health Record) → S-17 (Report Upload) → S-18 (Report Preview & Approval) → S-19 (Report Sharing)

**Main steps**

**1. **Select file and validate type/size.

**2. **Upload securely and malware-scan on the server.

**3. **Run OCR/extraction as an unapproved draft with confidence/provenance.

**4. **Let the user compare extracted values with the original.

**5. **Save only user-approved records.

**6. **Share with recipient, scope and expiry.

**Branches / exceptions**

- Invalid/oversized/unsafe file → reject with clear reason.

- Incomplete OCR → draft only; no auto-commit.

- Expired/revoked share → deny access.

**Completion criteria: **Original file, extracted draft and approved record are separately traceable.

**Dependencies: **Secure object storage, Malware scanning, OCR/extraction, Document versioning, Expiring share tokens

## UF-11  |  Privacy, permissions and security management

**Start screen: **P-04 — Privacy Center

**Screen path: **P-04 (Privacy Center) → P-05 (Permission Management) → P-06 (Security & Sessions) → P-09 (Data Export) → P-10 (Account Deletion) → F-07 (Family Access Management & Revocation) → AI-03 (AI Data Permissions)

**Main steps**

**1. **Review what data is collected, why and where it is processed.

**2. **Review AI/family permissions.

**3. **Change/revoke OS and in-app grants.

**4. **Review sessions and revoke other sessions.

**5. **Export or request account deletion.

**Branches / exceptions**

- Revocation → disable future processing/access and invalidate dependent caches.

- OS permission may require a separate OS settings action.

- Deletion → explain retention exceptions and provide status/receipt.

**Completion criteria: **Sensitive APIs enforce authorization server-side; permission changes propagate across services.

**Dependencies: **Consent ledger, Permission service, Session service, Audit and retention systems

## UF-12  |  Logout and account deletion

**Start screen: **P-00 — Profile & Settings Home

**Screen path: **P-00 (Profile & Settings Home) → P-01 (Personal Details) → P-02 (Health Profile) → P-03 (Notification Preferences) → P-07 (Language, Time Zone & Calendar) → P-08 (Appearance & Accessibility) → P-11 (Help Center) → P-12 (Support Request) → P-13 (About, Policies & Legal Documents) → P-14 (Subscription / Plan) → P-15 (Logout Confirmation) → A-03 (Mobile Number Entry)

**Main steps**

**1. **Choose logout or the separate account-deletion path.

**2. **For logout, confirm and terminate the current session.

**3. **For deletion, optionally export data.

**4. **Revoke family/device/session access as required.

**5. **Re-authenticate, submit deletion request and show status/receipt.

**Branches / exceptions**

- Cancel → no destructive operation.

- Deletion pending → clear status and retention exceptions.

- Logout → clear sensitive local cache but do not delete account records.

**Completion criteria: **Logout and deletion are separate workflows with correct revocation and audit behavior.

**Dependencies: **Auth/session API, Deletion workflow, Consent/share revocation, Retention and receipt service

