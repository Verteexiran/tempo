### DVC-01  |  Add Device or Data Source

**Prototype reference title (FA): **افزودن دستگاه

**Prototype subtitle (FA): **افزودن دستگاه و همگام‌سازی

**Purpose: **Select source type, brand/group and model before attempting pairing. Only verified compatibility should be presented in production.

**Semantic display checklist**

- Source type selector: wearable, phone health platform, medical sensor or manual entry.

- Brand/group and model fields/selectors.

- Continue to pairing and back actions.

- Production catalog must come from a tested compatibility matrix.

**Direct navigation destinations: **DVC-02 — Device Discovery & Pairing; DVC-00 — Device Center

**Interactive control inventory (5 controls)**

| **Visible element / purpose** | **Stable reference** | **Expected behavior / destination** |
| --- | --- | --- |
| Device/source type Source label: ساعت یا مچ‌بند پلتفرم سلامت گوشی حسگر پزشکی ثبت دستی | deviceType Single select Options: Watch / band, Phone health platform, Medical sensor, Manual entry | User input; validate and persist according to the field rules below. |
| Brand/source group Source label: دستگاه نمونه A پلتفرم سیستم‌عامل دستگاه نمونه B | deviceBrand Single select Options: Sample device A, Operating-system platform, Sample device B | User input; validate and persist according to the field rules below. |
| Device model Source label: مدل | deviceModel Text input Placeholder: نام مدل موردنظر | User input; validate and persist according to the field rules below. |
| Navigate: بررسی و ادامه به جفت‌سازی | TARGET SCREEN DVC-02 | Open DVC-02 — Device Discovery & Pairing and preserve necessary record/notification context. |
| Navigate: بازگشت | TARGET SCREEN DVC-00 | Open DVC-00 — Device Center and preserve necessary record/notification context. |

**Related flows: **UF-07 — Device connection and synchronization

**Implementation rule: **Offer only device models and operating-system versions listed as supported in the approved compatibility matrix.

**Important / open point: **Use a real compatibility matrix by device model, firmware and OS version. Do not treat a brand name as proof of support.

**Acceptance tests: **QA-DVC-003
