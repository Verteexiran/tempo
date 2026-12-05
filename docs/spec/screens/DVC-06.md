### DVC-06  |  Connection Troubleshooting

**Prototype reference title (FA): **عیب‌یابی اتصال

**Prototype subtitle (FA): **افزودن دستگاه و همگام‌سازی

**Purpose: **Explain common connection and permission errors and provide retry/history paths.

**Semantic display checklist**

- Troubleshooting rows for Bluetooth off, permission denied, device not found and unsupported model.

- Retry action and error-history shortcut.

- Never show Connected for an unsupported/unverified source.

**Direct navigation destinations: **P-05 — Permission Management; DVC-03 — Health Platform Permissions; DVC-02 — Device Discovery & Pairing; DVC-01 — Add Device or Data Source; DVC-05 — Synchronization History

**Action IDs used on this screen: **retry-device

**Interactive control inventory (6 controls)**

| **Visible element / purpose** | **Stable reference** | **Expected behavior / destination** |
| --- | --- | --- |
| Navigate: Bluetooth خاموش است تنظیمات دستگاه را بررسی کنید. ‹ | TARGET SCREEN P-05 | Open P-05 — Permission Management and preserve necessary record/notification context. |
| Navigate: مجوز رد شده مجوز سیستم‌عامل را بررسی کنید. ‹ | TARGET SCREEN DVC-03 | Open DVC-03 — Health Platform Permissions and preserve necessary record/notification context. |
| Navigate: دستگاه پیدا نمی‌شود فاصله، شارژ و حالت pairing را بررسی کنید. ‹ | TARGET SCREEN DVC-02 | Open DVC-02 — Device Discovery & Pairing and preserve necessary record/notification context. |
| Navigate: مدل پشتیبانی نمی‌شود در این صورت اتصال موفق نشان داده نمی‌شود. ‹ | TARGET SCREEN DVC-01 | Open DVC-01 — Add Device or Data Source and preserve necessary record/notification context. |
| Retry device pairing with bounded backoff and an understandable failure reason. Source label (FA): تلاش مجدد Control order: 5 | ACTION ID retry-device | Use native/device integration with compatibility checks, permission state, a bounded timeout, idempotent sync, checkpointing, deduplication and recoverable errors. |
| Navigate: مشاهده تاریخچه خطا | TARGET SCREEN DVC-05 | Open DVC-05 — Synchronization History and preserve necessary record/notification context. |

**Related flows: **UF-07 — Device connection and synchronization

**Implementation rule: **Devices: use a model/OS compatibility matrix, handshake, checkpoints, idempotency, deduplication, retry/backoff and logs without sensitive health data.

**Acceptance tests: **Use the module-level test states and the cross-screen QA checklist in Section 9.
