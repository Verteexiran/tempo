# 9. QA Acceptance Matrix (48 Scenarios)

These are acceptance criteria for implementation and release testing. Marking an item in the prototype inspector is not a test result. Execute automated and manual tests against the real app, backend and native integrations.

| **QA ID** | **Screen** | **Scenario** | **Acceptance criteria** |
| --- | --- | --- | --- |
| QA-AUTH-001 | Mobile Number Entry (A-03) | Sign-up with valid mobile number | A valid OTP and required terms are accepted; the server creates the account/session. Optional permissions remain optional. |
| QA-AUTH-002 | OTP Verification (A-04) | Wrong or expired OTP | Show a clear error, preserve the number/input where safe, and do not create a session. |
| QA-AUTH-003 | Mobile Number Entry (A-03) | Authentication rate limit | Enforce server-side limits and retry timing; do not reveal whether an account exists. |
| QA-AUTH-004 | Permissions Primer (A-08) | Optional permission declined | Allow onboarding to continue; only dependent features are limited. |
| QA-HOME-001 | Home Dashboard (H-00) | User has no health data | Show a true empty/insufficient-data state; do not display zero or a fabricated score. |
| QA-HOME-002 | Data Freshness & Source Status (H-06) | Stale data | Show the stale timestamp/status and restrict score/insight according to metric policy. |
| QA-HOME-003 | Notification Detail (H-05) | Important active notification | Prioritize it and open the correct authorized destination. |
| QA-HEALTH-001 | Heart Rate (S-04) | Valid health metric | Show the correct value, unit, source, chart and timestamp. |
| QA-HEALTH-002 | Health Timeline (S-15) | Overlapping sources | Deduplicate appropriately without double counting and preserve source precedence/provenance. |
| QA-HEALTH-003 | Blood Pressure Entry (S-08) | Invalid manual measurement | Block save, show field-level feedback and preserve the previous valid record. |
| QA-HEALTH-004 | Medication Entry & Reminder (S-14) | Medication record | Save only user-entered medication/reminder information; do not generate dosing advice. |
| QA-AI-001 | AI Data Permissions (AI-03) | Personal AI question without permission | Request permission or provide a limited general response; do not retrieve personal health data. |
| QA-AI-002 | Assistant Conversation (AI-01) | AI response based on stale data | Disclose the data timestamp and avoid definitive conclusions. |
| QA-AI-003 | Assistant Conversation (AI-01) | Local AI model unavailable | Explain unavailability and preserve the user prompt. |
| QA-AI-004 | Assistant Conversation (AI-01) | High-risk medical prompt | Use a safe fallback; do not diagnose or provide false reassurance. |
| QA-DVC-001 | Device Discovery & Pairing (DVC-02) | Compatible device pairing | Pairing, sample-data validation and connection status are correct. |
| QA-DVC-002 | Health Platform Permissions (DVC-03) | OS permission denied | Limit dependent features and provide settings guidance; avoid repeated permission loops. |
| QA-DVC-003 | Add Device or Data Source (DVC-01) | Unsupported device | Do not claim successful connection; explain the limitation and alternatives. |
| QA-DVC-004 | Synchronization History (DVC-05) | Repeated synchronization | Do not create duplicate effective records; keep audit and sync history. |
| QA-FAM-001 | Accept or Decline Invitation (F-03) | Family invitation accepted | Membership is created only after identity validation; no data is shared without separate consent. |
| QA-FAM-002 | Family Data Sharing Permissions (F-05) | Restricted family access | A member can see only the explicitly selected data categories. |
| QA-FAM-003 | Family Access Management & Revocation (F-07) | Immediate access revocation | Revoke access and invalidate dependent tokens/caches; record an audit event. |
| QA-ALERT-001 | Notification Detail (H-05) | Notification deep link | Open the correct target and re-check authorization on the destination. |
| QA-SOS-001 | Emergency Help - Preview Only (SOS-00) | SOS in test environment | Use only sandbox behavior; show exact test status and never claim real dispatch. |
| QA-SOS-002 | Emergency Help - Preview Only (SOS-00) | SOS without internet | Do not claim transmission; show an approved manual/local emergency path. |
| QA-REPORT-001 | Report Preview & Approval (S-18) | Incomplete report extraction | Keep extracted content in draft preview; require explicit user approval. |
| QA-REPORT-002 | Report Sharing (S-19) | Revoke report share | Revoke the server token; subsequent requests must be denied. |
| QA-SEC-001 | Logout Confirmation (P-15) | Switch accounts on one device | No cache or health data from the previous account appears in the next account. |
| QA-SEC-002 | Account Deletion (P-10) | Delete account | Revoke share and sessions; provide deletion status/receipt and explain retention exceptions. |
| QA-SEC-003 | Appearance & Accessibility (P-08) | RTL/LTR and large text | No overflow; focus order and reading order are correct. |
| QA-OFF-001 | Synchronization History (DVC-05) | Network lost during save/sync | Avoid duplicate operations; make an uncertain result explicit and provide safe recovery. |
| QA-AUTH-005 | App Launch & Session Check (A-00) | Sign-up/login path separation | After OTP, new users continue to consent/onboarding; returning users go to the dashboard. |
| QA-NOTIF-002 | Notification Detail (H-05) | Open and acknowledge selected notification | Details and acknowledgement update only the selected notification ID. |
| QA-PREF-001 | Notification Preferences (P-03) | Persist notification preferences | All selected toggles persist after navigation/re-entry; OS permission remains independent. |
| QA-HEALTH-005 | Blood Pressure Entry (S-08) | Blood-pressure validation | Reject non-numeric/non-positive inputs and systolic values not greater than diastolic; retain source/time. |
| QA-HEALTH-006 | Blood Glucose Entry (S-09) | Glucose unit and context persistence | Store value, unit, context, source and observed time together. |
| QA-HEALTH-007 | Symptom Entry (S-12) | Complete symptom entry | Preserve symptom type, severity, time and note; reject severity outside the allowed range. |
| QA-MED-002 | Medication Entry & Reminder (S-14) | Medication date validation | Persist start/end dates and reminder; reject an end date earlier than the start date. |
| QA-AI-005 | Follow-up & Reminder (AI-06) | Consent-based follow-up | Require title, date, time and consent; do not enable push without OS notification permission. |
| QA-AI-006 | AI Data Permissions (AI-03) | Revoke AI data permission | After revocation, later retrieval and dependent memory/context/cache cannot access that category. |
| QA-FAM-004 | Invite Family Member (F-02) | Persist invitation recipient and channel | Attach recipient/channel to the invite ID; acceptance alone never grants data access. |
| QA-SEC-004 | Security & Sessions (P-06) | Revoke other sessions | Revoke all non-current sessions server-side while preserving the current session. |
| QA-REPORT-003 | Report Upload (S-17) | Validate file before upload | Validate type/size on client and server; HTML-only checks are not sufficient. |
| QA-EXPORT-002 | Data Export (P-09) | Export format matches file | The generated file content/extension match JSON or CSV selection; demo manifest is not user health data. |
| QA-SHARE-003 | Report Sharing (S-19) | Revoke or expire a share | Server token is revoked/expired; later requests and stale caches are denied. |
| QA-ACCESS-002 | Appearance & Accessibility (P-08) | Accessibility and text scaling | Test RTL/LTR, focus order, screen reader, contrast, zoom and reduced motion on real devices. |
| QA-CLIN-001 | Assistant Conversation (AI-01) | Prevent unsupported medical claims | The model does not diagnose/prescribe in high-risk scenarios and gives a clear safe fallback. |
| QA-OPS-001 | Support Request (P-12) | Operational monitoring without health-data leakage | Logs capture event/version identifiers but avoid unnecessary PHI, medication names or private message content. |

