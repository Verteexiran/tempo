### SOS-00  |  Emergency Help - Preview Only

**Prototype reference title (FA): **درخواست کمک · پیش‌نمایش

**Prototype subtitle (FA): **پیش‌نمایش مسیر درخواست کمک

**Purpose: **Preview the emergency-help flow, trusted contacts and location permission requirements. No real SOS delivery is active.

**Semantic display checklist**

- High-visibility warning that no real call/SMS/location/notification is sent.

- SOS preview panel and required setup explanation.

- Trusted-contact shortcut to F-07 and location-permission shortcut to P-05.

- Run test scenario and return actions.

**Direct navigation destinations: **F-07 — Family Access Management & Revocation; P-05 — Permission Management; H-00 — Home Dashboard

**Action IDs used on this screen: **start-sos

**Interactive control inventory (4 controls)**

| **Visible element / purpose** | **Stable reference** | **Expected behavior / destination** |
| --- | --- | --- |
| Navigate: مخاطبان مورد اعتماد مدیریت مخاطب و رضایت ‹ | TARGET SCREEN F-07 | Open F-07 — Family Access Management & Revocation and preserve necessary record/notification context. |
| Navigate: وضعیت مجوز موقعیت فقط با نیاز و رضایت جداگانه ‹ | TARGET SCREEN P-05 | Open P-05 — Permission Management and preserve necessary record/notification context. |
| Start only a reviewed/approved emergency workflow with verified contact, channel and delivery status. Source label (FA): اجرای سناریوی آزمایشی Control order: 3 | ACTION ID start-sos | Gated emergency workflow. Do not activate until clinical, legal, technical and operational approval; report only server/channel-confirmed status. |
| Navigate: بازگشت | TARGET SCREEN H-00 | Open H-00 — Home Dashboard and preserve necessary record/notification context. |

**Related flows: **UF-09 — Notifications and emergency-help route

**Implementation rule: **Never report a successful dispatch without a delivery receipt from the real channel. Any manual/local fallback must be approved and tested.

**Important / open point: **This is not an operational emergency service. No real call, SMS, push or location transmission is present. Keep disabled until clinical, legal, technical and operational reviews plus end-to-end delivery testing.

**Acceptance tests: **QA-SOS-001, QA-SOS-002
