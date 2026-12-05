### DVC-00  |  Device Center

**Prototype reference title (FA): **مرکز دستگاه‌ها

**Prototype subtitle (FA): **افزودن دستگاه و همگام‌سازی

**Purpose: **Show connected devices and entry points for add, detail, sync history and troubleshooting.

**Semantic display checklist**

- Connected-device list or empty state.

- Add-device action.

- Links to device details, sync history and troubleshooting.

- Make clear that sample brand/model names are not a validated compatibility list.

**Direct navigation destinations: **DVC-01 — Add Device or Data Source; DVC-04 — Device Details; DVC-05 — Synchronization History; DVC-06 — Connection Troubleshooting

**Interactive control inventory (5 controls)**

| **Visible element / purpose** | **Stable reference** | **Expected behavior / destination** |
| --- | --- | --- |
| Navigate: افزودن دستگاه | TARGET SCREEN DVC-01 | Open DVC-01 — Add Device or Data Source and preserve necessary record/notification context. |
| Navigate: افزودن دستگاه | TARGET SCREEN DVC-01 | Open DVC-01 — Add Device or Data Source and preserve necessary record/notification context. |
| Navigate: دستگاه‌های متصل وضعیت، زمان sync و مجوزها ‹ | TARGET SCREEN DVC-04 | Open DVC-04 — Device Details and preserve necessary record/notification context. |
| Navigate: تاریخچه همگام‌سازی موفق، ناموفق و تکراری ‹ | TARGET SCREEN DVC-05 | Open DVC-05 — Synchronization History and preserve necessary record/notification context. |
| Navigate: عیب‌یابی خطاهای اتصال و مجوز ‹ | TARGET SCREEN DVC-06 | Open DVC-06 — Connection Troubleshooting and preserve necessary record/notification context. |

**Related flows: **UF-07 — Device connection and synchronization

**Implementation rule: **Devices: use a model/OS compatibility matrix, handshake, checkpoints, idempotency, deduplication, retry/backoff and logs without sensitive health data.

**Acceptance tests: **Use the module-level test states and the cross-screen QA checklist in Section 9.
