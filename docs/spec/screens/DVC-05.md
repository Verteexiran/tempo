### DVC-05  |  Synchronization History

**Prototype reference title (FA): **تاریخچه همگام‌سازی

**Prototype subtitle (FA): **افزودن دستگاه و همگام‌سازی

**Purpose: **Show the history of successful/failed sync attempts and duplicate/error context.

**Semantic display checklist**

- Synchronization history heading and list/empty state.

- Each sync run should show sync ID/time, outcome, records processed, duplicates and recoverable errors.

- History must distinguish successful, failed, partial and duplicate outcomes.

**Direct navigation destinations: **DVC-04 — Device Details

**Interactive control inventory (1 controls)**

| **Visible element / purpose** | **Stable reference** | **Expected behavior / destination** |
| --- | --- | --- |
| Navigate: شروع همگام‌سازی | TARGET SCREEN DVC-04 | Open DVC-04 — Device Details and preserve necessary record/notification context. |

**Related flows: **UF-07 — Device connection and synchronization

**Implementation rule: **Every synchronization run needs a sync ID, checkpoint, result, record counts, deduplication outcome and recoverable error information.

**Important / open point: **Each sync run needs a unique ID, checkpoint, status, record counts, duplicate handling and a recoverable error code.

**Acceptance tests: **QA-DVC-004, QA-OFF-001
