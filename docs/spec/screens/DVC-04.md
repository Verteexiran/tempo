### DVC-04  |  Device Details

**Prototype reference title (FA): **جزئیات دستگاه

**Prototype subtitle (FA): **افزودن دستگاه و همگام‌سازی

**Purpose: **Show device connection, last sync and active permissions; allow sync, remove and troubleshoot actions.

**Semantic display checklist**

- Device detail/status card.

- Connection status, last sync and active permissions.

- Sync now, remove connection and troubleshooting actions.

- Removing a device must not erase historical measurements unless separately requested.

**Direct navigation destinations: **DVC-06 — Connection Troubleshooting; DVC-05 — Synchronization History; DVC-03 — Health Platform Permissions

**Action IDs used on this screen: **sync-now, remove-device

**Interactive control inventory (6 controls)**

| **Visible element / purpose** | **Stable reference** | **Expected behavior / destination** |
| --- | --- | --- |
| Navigate: وضعیت اتصال Disconnected ‹ | TARGET SCREEN DVC-06 | Open DVC-06 — Connection Troubleshooting and preserve necessary record/notification context. |
| Navigate: آخرین همگام‌سازی ثبت نشده ‹ | TARGET SCREEN DVC-05 | Open DVC-05 — Synchronization History and preserve necessary record/notification context. |
| Navigate: مجوزهای فعال Health / Activity / Bluetooth ‹ | TARGET SCREEN DVC-03 | Open DVC-03 — Health Platform Permissions and preserve necessary record/notification context. |
| Run device synchronization with idempotency, checkpointing, deduplication and retry. Source label (FA): همگام‌سازی اکنون Control order: 4 | ACTION ID sync-now | Use native/device integration with compatibility checks, permission state, a bounded timeout, idempotent sync, checkpointing, deduplication and recoverable errors. |
| Revoke the device connection while preserving historical records/provenance. Source label (FA): حذف اتصال دستگاه Control order: 5 | ACTION ID remove-device | Use native/device integration with compatibility checks, permission state, a bounded timeout, idempotent sync, checkpointing, deduplication and recoverable errors. |
| Navigate: عیب‌یابی | TARGET SCREEN DVC-06 | Open DVC-06 — Connection Troubleshooting and preserve necessary record/notification context. |

**Related flows: **UF-07 — Device connection and synchronization

**Implementation rule: **Devices: use a model/OS compatibility matrix, handshake, checkpoints, idempotency, deduplication, retry/backoff and logs without sensitive health data.

**Acceptance tests: **Use the module-level test states and the cross-screen QA checklist in Section 9.
