### SOS-01  |  Emergency Request Test Status

**Prototype reference title (FA): **وضعیت درخواست آزمایشی

**Prototype subtitle (FA): **نتیجه سناریوی آزمایشی کمک

**Purpose: **Show the test-request state and clearly state whether anything has actually been sent; support cancel/back only for the simulated flow.

**Semantic display checklist**

- Test-scenario badge and request status.

- Explicit delivery status stating that no real message/call was sent.

- Cancel scenario and return-to-dashboard actions.

- Do not imply successful emergency delivery without a verified delivery receipt.

**Direct navigation destinations: **H-00 — Home Dashboard

**Action IDs used on this screen: **cancel-sos

**Interactive control inventory (2 controls)**

| **Visible element / purpose** | **Stable reference** | **Expected behavior / destination** |
| --- | --- | --- |
| Cancel a test/real SOS request idempotently and report whether cancellation succeeded. Source label (FA): لغو سناریو Control order: 1 | ACTION ID cancel-sos | Gated emergency workflow. Do not activate until clinical, legal, technical and operational approval; report only server/channel-confirmed status. |
| Navigate: بازگشت به داشبورد | TARGET SCREEN H-00 | Open H-00 — Home Dashboard and preserve necessary record/notification context. |

**Related flows: **UF-09 — Notifications and emergency-help route

**Implementation rule: **Sensitive flows: SOS is not operational until recipient, channel, permission, local-market policy, end-to-end delivery and fallback have been tested.

**Important / open point: **Never show “sent” or “delivered” without a confirmed delivery receipt from the actual channel. Cancellation must report whether it succeeded.

**Acceptance tests: **Use the module-level test states and the cross-screen QA checklist in Section 9.
