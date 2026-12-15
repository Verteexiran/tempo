# TEMPO Roadmap

## Development Phases

### Phase 0: Bootstrap
- Initial project setup, monorepo structure, CI/CD pipeline
- Screen IDs: Foundational IDs

### Phase 1: Backend Foundation ✅
- [x] FastAPI application structure
- [x] Database schema and Alembic migrations
- [x] Redis integration
- [x] Authentication and OTP service
- [x] API endpoints scaffold
- [x] Measurement domain, provenance, deduplication and freshness services
- [x] Consent-gated measurement and health timeline API
- [x] Deterministic OpenAPI export and contract test

### Phase 2: Mobile Foundation ✅
- [x] Expo project setup
- [x] React Navigation structure
- [x] TanStack Query integration
- [x] Zustand state management
- [x] Vazirmatn font integration

### Phase 3: Onboarding (A-00 to A-11) ✅
- A-00: App Launch & Session Check
- A-01: Welcome
- A-02: Language Selection
- A-03: Mobile Number Entry
- A-04: OTP Verification
- A-05: Consents & Data Permissions
- A-06: Basic Profile Details
- A-07: Health Baseline
- A-08: Permissions Primer
- A-09: Device Connection Introduction
- A-10: Initial Data Readiness Check
- A-11: Onboarding Complete

### Phase 4: Home & Notifications (H-00 to H-07)
- H-00: Home Dashboard
- H-01: Daily Brief
- H-02: Insight Detail
- H-03: Recommendation Detail
- H-04: Notification Center
- H-05: Notification Detail
- H-06: Data Freshness & Source Status
- H-07: Quick Health Log

### Phase 5: Health & Medical Record (S-00 to S-19)
- S-00: Health Overview
- S-01: Health Score Detail *(gated/pending)*
- S-02: Readiness Detail *(gated/pending)*
- S-03: SORA - Gated / Not Approved
- S-04: Heart Rate
- S-05: Sleep
- S-06: Activity
- S-07: Recovery
- S-08: Blood Pressure Entry
- S-09: Blood Glucose Entry
- S-10: Blood Oxygen (SpO2)
- S-11: Symptom List
- S-12: Symptom Entry
- S-13: Medication List
- S-14: Medication Entry & Reminder
- S-15: Health Timeline
- S-16: Health Record
- S-17: Report Upload
- S-18: Report Preview & Approval
- S-19: Report Sharing

### Phase 6: Reports & Documents (S-16 to S-19)
- Report upload, preview, approval, and sharing flows

### Phase 7: Devices & Health Connect (DVC-00 to DVC-06)
- DVC-00: Device Center
- DVC-01: Add Device or Data Source
- DVC-02: Device Discovery & Pairing
- DVC-03: Health Platform Permissions
- DVC-04: Device Details
- DVC-05: Synchronization History
- DVC-06: Connection Troubleshooting

### Phase 8: Assistant (AI-00 to AI-06)
- AI-00: Assistant Home
- AI-01: Assistant Conversation
- AI-02: Answer Evidence & Explanation
- AI-03: AI Data Permissions
- AI-04: Conversation History
- AI-05: Assistant Memory Controls
- AI-06: Follow-up & Reminder

### Phase 9: Family (F-00 to F-07)
- F-00: Family Overview
- F-01: Create Family Group
- F-02: Invite Family Member
- F-03: Accept or Decline Invitation
- F-04: Family Member Details
- F-05: Family Data Sharing Permissions
- F-06: Family Alerts
- F-07: Family Access Management & Revocation

### Phase 10: Profile/Security/Settings (P-00 to P-15)
- P-00: Profile & Settings Home
- P-01: Personal Details
- P-02: Health Profile
- P-03: Notification Preferences
- P-04: Privacy Center
- P-05: Permission Management
- P-06: Security & Sessions
- P-07: Language, Time Zone & Calendar
- P-08: Appearance & Accessibility
- P-09: Data Export
- P-10: Account Deletion
- P-11: Help Center
- P-12: Support Request
- P-13: About, Policies & Legal Documents
- P-14: Subscription / Plan *(placeholder)*
- P-15: Logout Confirmation

### Phase 11: SOS Preview + Hardening (SOS-00, SOS-01)
- SOS-00: Emergency Help - Preview Only
- SOS-01: Emergency Request Test Status

### Phase 12: Regression & Release
- Full test suite execution
- Performance testing
- Beta testing and feedback
- Production release preparation
