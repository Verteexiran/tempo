### DVC-03  |  Health Platform Permissions

**Prototype reference title (FA): **مجوز پلتفرم سلامت

**Prototype subtitle (FA): **افزودن دستگاه و همگام‌سازی

**Purpose: **Request only necessary native health/activity/Bluetooth permissions, with a limited-access continuation path.

**Semantic display checklist**

- Separate checkboxes for health, activity and Bluetooth permissions.

- Apply permissions and continue with limited access actions.

- Native permission result must be re-read from the OS after the prompt; UI checkbox is not proof of OS permission.

**Direct navigation destinations: **DVC-04 — Device Details

**Action IDs used on this screen: **apply-device-permissions

**Interactive control inventory (5 controls)**

| **Visible element / purpose** | **Stable reference** | **Expected behavior / destination** |
| --- | --- | --- |
| Native health permission Source label: دسترسی سلامت | permHealth Checkbox / toggle | User input; validate and persist according to the field rules below. |
| Native activity permission Source label: دسترسی فعالیت | permActivity Checkbox / toggle | User input; validate and persist according to the field rules below. |
| Bluetooth permission Source label: Bluetooth | permBluetooth Checkbox / toggle | User input; validate and persist according to the field rules below. |
| Apply native permissions and complete pairing only after a valid handshake/sample-data check. Source label (FA): اعمال مجوز آزمایشی و ادامه Control order: 4 | ACTION ID apply-device-permissions | Use native/device integration with compatibility checks, permission state, a bounded timeout, idempotent sync, checkpointing, deduplication and recoverable errors. |
| Navigate: ادامه با دسترسی محدود | TARGET SCREEN DVC-04 | Open DVC-04 — Device Details and preserve necessary record/notification context. |

**Related flows: **UF-07 — Device connection and synchronization

**Implementation rule: **Devices: use a model/OS compatibility matrix, handshake, checkpoints, idempotency, deduplication, retry/backoff and logs without sensitive health data.

**Acceptance tests: **QA-DVC-002
