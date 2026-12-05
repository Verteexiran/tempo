### DVC-02  |  Device Discovery & Pairing

**Prototype reference title (FA): **جفت‌سازی دستگاه

**Prototype subtitle (FA): **افزودن دستگاه و همگام‌سازی

**Purpose: **Discover/pair a source with a start/stop scan experience and a troubleshooting route.

**Semantic display checklist**

- Pairing preparation and Bluetooth/device proximity instruction.

- Scan status and start/stop scan actions.

- Troubleshooting route.

- Use timeout, OS permission checks and resource cleanup for a real native scan.

**Direct navigation destinations: **DVC-06 — Connection Troubleshooting

**Action IDs used on this screen: **scan-device, stop-scan

**Interactive control inventory (3 controls)**

| **Visible element / purpose** | **Stable reference** | **Expected behavior / destination** |
| --- | --- | --- |
| Start native device discovery with permission, timeout and compatibility checks. Source label (FA): شروع اسکن نمایشی Control order: 1 | ACTION ID scan-device | Use native/device integration with compatibility checks, permission state, a bounded timeout, idempotent sync, checkpointing, deduplication and recoverable errors. |
| Stop discovery and release native resources. Source label (FA): توقف اسکن Control order: 2 | ACTION ID stop-scan | Use native/device integration with compatibility checks, permission state, a bounded timeout, idempotent sync, checkpointing, deduplication and recoverable errors. |
| Navigate: عیب‌یابی اتصال | TARGET SCREEN DVC-06 | Open DVC-06 — Connection Troubleshooting and preserve necessary record/notification context. |

**Related flows: **UF-07 — Device connection and synchronization

**Implementation rule: **Devices: use a model/OS compatibility matrix, handshake, checkpoints, idempotency, deduplication, retry/backoff and logs without sensitive health data.

**Acceptance tests: **QA-DVC-001
