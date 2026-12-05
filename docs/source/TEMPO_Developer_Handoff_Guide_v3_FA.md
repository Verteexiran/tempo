# TEMPO | راهنمای تحویل فنی و مرجع جریان محصول

**نسخه سند:** 3.0  |  **تاریخ:** ۴ دسامبر ۲۰۲۶  |  **زبان:** فارسی

## هدف این بسته
این بسته برای انتقال رفتار محصول TEMPO به تیم برنامه‌نویسی آماده شده است. HTML ضمیمه یک Functional Flow Reference و پروتوتایپ کلیک‌پذیر است؛ سند طراحی بصری نهایی نیست. تیم UX/UI می‌تواند ظاهر، چیدمان، رنگ، تایپوگرافی و کامپوننت‌ها را از نو طراحی کند، اما باید شناسه‌های پایدار صفحه‌ها و اکشن‌ها و قرارداد رفتاری آن‌ها را حفظ کند.

> **دستور قطعی به تیم توسعه:** ظاهر فعلی HTML را به‌عنوان UI نهایی کپی نکنید. قبل از پیاده‌سازی هر صفحه، UX/UI مصوب را ملاک قرار دهید؛ سپس Screen ID، Action ID، مقصد، اعتبارسنجی، وضعیت، خطا و خروجی را با این مرجع تطبیق دهید. هیچ رفتار یا نتیجه پزشکی را از متن نمونه یا داده ساختگی استنباط نکنید.

## محتویات و دامنه

| شاخص | پوشش |
|---|---:|
| صفحه‌های اصلی IA | 78 |
| صفحه‌های تکمیلی SOS | 2 |
| مجموع Screen IDها | 80 |
| جریان‌های اصلی | 12 |
| Action IDهای مستند | 65 |
| گروه‌های آمادگی استارتاپ | 11 |
| سناریوهای پذیرش QA | 48 |

### مرز پروتوتایپ
- All state is in-memory and reset on reload.
- No real authentication, OTP, health data source, device, model, upload, notification delivery, family sharing, support backend, export backend or SOS dispatch is connected.
- Clinical formulas, diagnosis, treatment recommendations and operational SOS remain gated.
- وضعیت‌های ذخیره‌شده فقط در حافظه همان صفحه/نشست نمونه هستند و با reload پاک می‌شوند؛ این رفتار جایگزین persistence محصول نیست.
- OTP ثابت `123456` فقط fixture نمایشی است و نباید در محیط واقعی یا تست پذیرش امنیتی استفاده شود.
- اعداد سلامت، نمودارها، توصیه‌ها و پیام‌های AI نمونه‌اند و تأیید بالینی یا خروجی الگوریتم واقعی محسوب نمی‌شوند.

## قواعد غیرقابل مذاکره برای پیاده‌سازی
- Preserve all existing Screen IDs and action IDs.
- Use final approved UX/UI for visual implementation; do not copy this HTML layout as the app design.
- Implement backend authorization on every sensitive API, not only UI gating.
- Every health datapoint must retain source, timestamp, timezone, unit, quality and provenance.
- Consent revocation must propagate to AI retrieval, memory, sharing, cache and processors.
- No clinical claim or SOS capability may ship without appropriate evidence, review and market-specific approval.
- شناسه‌های فعلی صفحه و اکشن را حذف یا دوباره شماره‌گذاری نکنید. اگر UX صفحه‌ای را ادغام/تفکیک کرد، نگاشت قدیم به جدید را در یک route/traceability map ثبت کنید.
- کلیک روی دکمه، موفقیت عملیات را تضمین نمی‌کند. UI باید وضعیت‌های `pending`، `succeeded`، `failed`، `retryable`، `cancelled` و در عملیات همگام‌سازی/فایل `partial` را از نتیجه واقعی سرویس نمایش دهد.
- Consent داخل برنامه، مجوز سیستم‌عامل، مجوز دسترسی به داده در AI و اجازه اشتراک‌گذاری با خانواده، مفاهیم جدا هستند؛ یکی را با دیگری جایگزین نکنید.
- دیده‌شدن اعلان با تأیید مشاهده، رفع هشدار یا تحویل پیام یکسان نیست. وضعیت‌های `seen`، `acknowledged`، `resolved` و `delivered` مجزا بمانند.
- اتصال دستگاه به‌معنی دریافت داده معتبر نیست. Pairing، permission، sync، freshness و quality مراحل مجزا هستند.

## نقشه صفحه‌ها و شناسه‌ها

### ۱. راه‌اندازی و ورود (12 صفحه)
`A-00` Splash / راه‌اندازی، `A-01` Welcome / خوش‌آمدگویی، `A-02` Language / انتخاب زبان، `A-03` ورود یا ساخت حساب، `A-04` تأیید شماره موبایل، `A-05` رضایت‌ها و مجوزهای داده، `A-06` اطلاعات پایه پروفایل، `A-07` خط پایه سلامت، `A-08` مقدمه مجوزها، `A-09` مقدمه اتصال دستگاه، `A-10` بررسی اولیه داده، `A-11` تکمیل راه‌اندازی

### ۲. خانه، گزارش و اعلان (8 صفحه)
`H-00` داشبورد خانه، `H-01` گزارش روزانه، `H-02` جزئیات بینش، `H-03` جزئیات پیشنهاد، `H-04` مرکز اعلان‌ها، `H-05` جزئیات اعلان، `H-06` تازگی داده‌ها، `H-07` ثبت سریع

### ۳. سلامت و پرونده (20 صفحه)
`S-00` نمای کلی سلامت، `S-01` جزئیات Health Score، `S-02` جزئیات Readiness، `S-03` SORA · غیرفعال تا تصویب، `S-04` ضربان قلب، `S-05` خواب، `S-06` فعالیت، `S-07` بازیابی، `S-08` فشار خون، `S-09` قند خون، `S-10` اکسیژن خون، `S-11` فهرست علائم، `S-12` ثبت علامت، `S-13` فهرست داروها، `S-14` ثبت دارو و یادآور، `S-15` خط زمانی سلامت، `S-16` پرونده سلامت، `S-17` بارگذاری گزارش، `S-18` پیش‌نمایش گزارش، `S-19` اشتراک‌گذاری گزارش

### ۴. دستیار هوشمند (7 صفحه)
`AI-00` خانه دستیار، `AI-01` گفت‌وگو، `AI-02` توضیح پاسخ و شواهد، `AI-03` مجوز داده برای AI، `AI-04` تاریخچه مکالمه، `AI-05` کنترل حافظه، `AI-06` پیگیری و یادآوری

### ۵. خانواده و مراقبت (8 صفحه)
`F-00` نمای خانواده، `F-01` ساخت گروه خانواده، `F-02` دعوت عضو، `F-03` پذیرش یا رد دعوت، `F-04` جزئیات عضو، `F-05` مجوزهای اشتراک‌گذاری، `F-06` هشدارهای خانواده، `F-07` مدیریت و لغو دسترسی

### ۶. دستگاه‌ها و همگام‌سازی (7 صفحه)
`DVC-00` مرکز دستگاه‌ها، `DVC-01` افزودن دستگاه، `DVC-02` جفت‌سازی دستگاه، `DVC-03` مجوز پلتفرم سلامت، `DVC-04` جزئیات دستگاه، `DVC-05` تاریخچه همگام‌سازی، `DVC-06` عیب‌یابی اتصال

### ۷. پروفایل، امنیت و تنظیمات (16 صفحه)
`P-00` پروفایل، `P-01` اطلاعات فردی، `P-02` پروفایل سلامت، `P-03` تنظیمات اعلان، `P-04` مرکز حریم خصوصی، `P-05` مدیریت مجوزها، `P-06` مرکز امنیت، `P-07` زبان و منطقه، `P-08` ظاهر و دسترس‌پذیری، `P-09` خروجی داده، `P-10` حذف حساب، `P-11` مرکز راهنما، `P-12` پشتیبانی، `P-13` درباره و اسناد حقوقی، `P-14` اشتراک، `P-15` تأیید خروج

### ۸. مسیرهای تکمیلی حساس (2 صفحه)
`SOS-00` درخواست کمک · پیش‌نمایش، `SOS-01` وضعیت درخواست آزمایشی

## شرح ۱۲ جریان اصلی

### UF-01 | اجرای اپ و انتخاب مسیر ورود
**نقطه شروع:** `A-00`
**صفحه‌ها:** `A-00` → `A-01` → `A-03` → `A-04` → `H-00`
**گام‌ها:**
1. اجرای برنامه و بررسی نسخه/وضعیت نشست
2. انتخاب تجربه جدید یا ورود بازگشتی
3. ورود شماره موبایل و اعتبارسنجی قالب
4. ارسال OTP و بررسی انقضا/تعداد تلاش
5. ساخت یا بازیابی نشست و ورود به مقصد مجاز
**شاخه‌ها و حالت‌های جایگزین:**
- کاربر جدید → onboarding
- کاربر بازگشتی → داشبورد پس از OTP
- شبکه/OTP ناموفق → خطای قابل بازیابی و حفظ ورودی
**معیار تکمیل:** کاربر با نشست معتبر در مقصد درست قرار گیرد؛ نقش و وضعیت حساب از سرور تعیین شود.
**وابستگی‌ها:** Identity/Auth API؛ OTP provider؛ Rate limit و abuse protection؛ Secure session storage
**رویدادهای تحلیلی پیشنهادی:** `auth.flow_started`، `auth.otp_requested`، `auth.otp_verified`، `auth.session_created`
**ریسک‌ها و کنترل‌ها:**
- عدم افشای وجود حساب
- OTP منقضی یا replay نشود
- هیچ داده سلامت پیش از consent پردازش نشود

### UF-02 | ثبت‌نام و راه‌اندازی اولیه
**نقطه شروع:** `A-01`
**صفحه‌ها:** `A-01` → `A-02` → `A-03` → `A-04` → `A-05` → `A-06` → `A-07` → `A-08` → `A-09` → `A-10` → `A-11`
**گام‌ها:**
1. معرفی ارزش محصول و انتخاب زبان
2. احراز شماره موبایل
3. نمایش نسخه‌بندی‌شده رضایت‌ها و ثبت انتخاب مستقل
4. جمع‌آوری حداقل اطلاعات پایه و خط پایه اختیاری
5. درخواست مجوزهای OS با توضیح قبل از درخواست
6. پیشنهاد اتصال منبع داده یا ادامه بدون دستگاه
7. بررسی کفایت و تازگی داده
8. تکمیل onboarding و نمایش داشبورد مناسب داده موجود
**شاخه‌ها و حالت‌های جایگزین:**
- رد مجوز اختیاری → ادامه با قابلیت محدود
- عدم اتصال دستگاه → dashboard با empty state
- داده ناکافی/قدیمی → عدم محاسبه score و insight قطعی
**معیار تکمیل:** کاربر onboarding را کامل کند و فهرست مجوزها/نسخه رضایت‌ها قابل ممیزی باشد.
**وابستگی‌ها:** Consent ledger؛ Profile service؛ OS permissions؛ Device integration catalog
**رویدادهای تحلیلی پیشنهادی:** `onboarding.started`، `consent.recorded`، `permission.granted_or_denied`، `onboarding.completed`
**ریسک‌ها و کنترل‌ها:**
- عدم اجبار به مجوز غیرضروری
- عدم نمایش صفر برای داده ناموجود
- امکان تکمیل یا اصلاح پروفایل در آینده

### UF-03 | ورود کاربر بازگشتی
**نقطه شروع:** `A-03`
**صفحه‌ها:** `A-03` → `A-04` → `H-00`
**گام‌ها:**
1. ورود شماره تماس
2. درخواست و تأیید OTP
3. بازیابی نشست و مجوزهای جاری
4. ورود به داشبورد یا مسیر تکمیل اطلاعات ناقص
**شاخه‌ها و حالت‌های جایگزین:**
- OTP غلط/منقضی → خطا و retry محدود
- حساب مسدود/نیازمند بازیابی → مسیر پشتیبانی امن
- حساب جدید → مسیر ثبت‌نام، نه ورود بازگشتی
**معیار تکمیل:** نشست جدید صادر شود و مجوزهای قدیمی بدون بررسی مجدد به کاربر/دستگاه جدید تعمیم داده نشوند.
**وابستگی‌ها:** Auth API؛ OTP provider؛ Session/device registry؛ Account recovery
**رویدادهای تحلیلی پیشنهادی:** `auth.login_started`، `auth.login_succeeded`، `auth.login_failed`، `session.revoked`
**ریسک‌ها و کنترل‌ها:**
- عدم account enumeration
- محافظت در برابر brute force و SIM-swap از طریق سیاست مکمل
- پاک‌سازی cache بین حساب‌ها

### UF-04 | مرور گزارش روزانه و اقدام
**نقطه شروع:** `H-00`
**صفحه‌ها:** `H-00` → `H-01` → `H-02` → `H-03` → `H-06` → `H-07` → `S-00` → `AI-00`
**گام‌ها:**
1. نمایش وضعیت داده و freshness در بالای داشبورد
2. نمایش شاخص‌های قابل محاسبه فقط با داده معتبر
3. بازکردن جزئیات و شواهد بینش
4. انتخاب اقدام یا ثبت سریع
5. بازگشت به گزارش و مشاهده وضعیت اقدام
**شاخه‌ها و حالت‌های جایگزین:**
- بدون داده → empty state و راه اتصال/ثبت دستی
- داده stale → برچسب زمان و محدودکردن تحلیل
- پیشنهاد نامناسب → ثبت feedback و dismiss
- هشدار مهم → اعلان با deep link و متن ایمن
**معیار تکمیل:** هر insight قابل ردیابی به داده/منبع/زمان/نسخه الگوریتم باشد؛ کاربر بتواند اقدام را انجام‌شده/تعویق/نامناسب علامت بزند.
**وابستگی‌ها:** Metrics service؛ Scoring/insight engine؛ Notification service؛ Analytics with privacy controls
**رویدادهای تحلیلی پیشنهادی:** `dashboard.viewed`، `insight.opened`، `recommendation.completed`، `recommendation.dismissed`
**ریسک‌ها و کنترل‌ها:**
- عدم امتیازدهی از داده ناکافی
- عدم رابطه علّی بی‌پشتوانه
- تفکیک توصیه عمومی از تصمیم پزشکی

### UF-05 | بررسی شاخص و ثبت دستی
**نقطه شروع:** `S-00`
**صفحه‌ها:** `S-00` → `S-01` → `S-02` → `S-03` → `S-04` → `S-05` → `S-06` → `S-07` → `S-08` → `S-09` → `S-10` → `S-11` → `S-12` → `S-13` → `S-14` → `S-15` → `S-16`
**گام‌ها:**
1. ورود به شاخص سلامت
2. مشاهده مقدار، واحد، منبع، timestamp و کیفیت
3. ثبت دستی یا مشاهده سوابق
4. مشاهده خط زمانی و پرونده
5. اصلاح/حذف رکورد طبق سیاست audit
**شاخه‌ها و حالت‌های جایگزین:**
- ورودی نامعتبر → خطای کنار فیلد و عدم ذخیره
- منبع دستگاه و دستی → نوع منبع جدا
- اندازه‌گیری تکراری → dedup و نگهداری provenance
- SORA/Recovery نامصوب → غیرفعال یا بدون مقدار
**معیار تکمیل:** همه رکوردها قابل ردیابی و اصلاح‌پذیر باشند؛ مقدار و واحد در تبدیل بین نمایش‌ها حفظ شود.
**وابستگی‌ها:** Health data model؛ Unit normalization؛ Device/source adapters؛ Data quality and dedup engine
**رویدادهای تحلیلی پیشنهادی:** `measurement.created`، `measurement.updated`، `measurement.rejected`، `health_record.viewed`
**ریسک‌ها و کنترل‌ها:**
- عدم تبدیل خودکار داده خام به تشخیص
- عدم حذف داده مبدأ در dedup
- مدیریت timezone و ساعت تابستانی

### UF-06 | گفت‌وگو با دستیار محلی و پیگیری
**نقطه شروع:** `AI-00`
**صفحه‌ها:** `AI-00` → `AI-01` → `AI-02` → `AI-03` → `AI-04` → `AI-05` → `AI-06`
**گام‌ها:**
1. بررسی دسترس‌پذیری مدل محلی
2. اخذ مجوز دسته‌ای و محدود به هدف
3. دریافت سؤال و بازیابی فقط داده‌های مجاز
4. تولید پاسخ همراه شواهد، زمان و محدودیت
5. ذخیره/حذف مکالمه و کنترل حافظه
6. ایجاد پیگیری با زمان و کانال مشخص
**شاخه‌ها و حالت‌های جایگزین:**
- بدون مجوز → پاسخ عمومی یا درخواست مجوز؛ بدون retrieval شخصی
- مدل خاموش → حفظ prompt و پیام محدودیت
- داده ناکافی/stale → عدم نتیجه‌گیری قطعی
- سؤال پرخطر → پاسخ ایمن و ارجاع به کمک مناسب
**معیار تکمیل:** هیچ داده خارج از scope به مدل/حافظه نرسد؛ پاسخ شخصی version و evidence قابل ممیزی داشته باشد.
**وابستگی‌ها:** On-device/local inference runtime؛ Permission-aware retrieval؛ Model/prompt registry؛ Safety evaluation and monitoring؛ Reminder scheduler
**رویدادهای تحلیلی پیشنهادی:** `ai.prompt_submitted`، `ai.retrieval_scoped`، `ai.response_created`، `ai.safety_fallback`، `ai.memory_changed`
**ریسک‌ها و کنترل‌ها:**
- ممانعت از تشخیص و تغییر دارو
- حذف context پس از revoke
- رمزنگاری ذخیره محلی و جلوگیری از log شدن PHI

### UF-07 | افزودن دستگاه و همگام‌سازی
**نقطه شروع:** `DVC-00`
**صفحه‌ها:** `DVC-00` → `DVC-01` → `DVC-02` → `DVC-03` → `DVC-04` → `DVC-05` → `DVC-06`
**گام‌ها:**
1. انتخاب نوع/برند/مدل منبع
2. بررسی compatibility matrix
3. جفت‌سازی و اخذ مجوزهای حداقلی
4. تأیید device identity و نمونه داده
5. اجرای sync و ثبت checkpoint
6. نمایش نتیجه و بازیابی خطا
**شاخه‌ها و حالت‌های جایگزین:**
- دستگاه ناسازگار → عدم نمایش اتصال موفق
- رد مجوز → ادامه با قابلیت محدود
- قطع شبکه → queue و retry کنترل‌شده
- تکرار sync → idempotency و dedup
**معیار تکمیل:** منبع، device ID، آخرین sync، scope مجوز و خطاها قابل مشاهده باشند.
**وابستگی‌ها:** OS Health APIs / vendor SDKs؛ Device compatibility matrix؛ Sync worker/queue؛ Idempotency keys and checkpoint store
**رویدادهای تحلیلی پیشنهادی:** `device.pairing_started`، `device.connected`، `sync.started`، `sync.completed`، `sync.failed`
**ریسک‌ها و کنترل‌ها:**
- عدم اعلام Connected قبل از handshake معتبر
- محدودیت battery/background execution
- مدیریت conflict بین چند منبع

### UF-08 | دعوت خانواده و اشتراک‌گذاری محدود
**نقطه شروع:** `F-00`
**صفحه‌ها:** `F-00` → `F-01` → `F-02` → `F-03` → `F-04` → `F-05` → `F-06` → `F-07`
**گام‌ها:**
1. ساخت گروه/تعریف مالک و نقش
2. ارسال دعوت با توکن یک‌بارمصرف و انقضا
3. پذیرش/رد دعوت توسط هویت دعوت‌شده
4. اخذ consent جدا برای هر دسته داده
5. اعمال مدت و سطح دسترسی
6. نمایش دسترسی و امکان لغو فوری
**شاخه‌ها و حالت‌های جایگزین:**
- دعوت منقضی/رد → هیچ دسترسی ایجاد نشود
- پذیرش بدون consent → عضویت بدون داده مشترک
- لغو دسترسی → token و cache دسترسی بی‌اثر شود
**معیار تکمیل:** عضو فقط داده‌هایی را در محدوده و مدت تأییدشده ببیند؛ تمام تغییرات ثبت ممیزی شوند.
**وابستگی‌ها:** Identity and invite service؛ RBAC/ABAC authorization؛ Consent ledger؛ Audit log and cache invalidation
**رویدادهای تحلیلی پیشنهادی:** `family.group_created`، `family.invite_sent`، `family.invite_accepted`، `share.granted`، `share.revoked`
**ریسک‌ها و کنترل‌ها:**
- اصل حداقل دسترسی
- جلوگیری از دعوت به شماره اشتباه
- عدم دسترسی به داده بعد از revoke

### UF-09 | اعلان، بررسی وضعیت و مسیر کمک
**نقطه شروع:** `H-04`
**صفحه‌ها:** `H-00` → `H-04` → `H-05` → `H-06` → `SOS-00` → `SOS-01`
**گام‌ها:**
1. تولید اعلان با شناسه یکتا و سطح اهمیت
2. نمایش اعلان و خواندن جزئیات همان شناسه
3. بازکردن مقصد پس از کنترل مجوز و وضعیت فعلی
4. در سناریوی کمک، نمایش مخاطب/کانال/وضعیت ارسال
5. ثبت نتیجه delivery یا شکست و راه جایگزین
**شاخه‌ها و حالت‌های جایگزین:**
- اعلان قدیمی → نمایش زمان و عدم فرض فعال بودن وضعیت
- مقصد غیرمجاز → رد deep link
- SOS بدون شبکه/مجوز → عدم ادعای ارسال و راهکار دستی
**معیار تکمیل:** seen، acknowledged، resolved و delivered وضعیت‌های مجزا باشند؛ ارسال اضطراری فقط پس از اعتبارسنجی end-to-end فعال شود.
**وابستگی‌ها:** Notification service؛ Deep-link authorization؛ Delivery receipts؛ Emergency contact and local dispatch policy
**رویدادهای تحلیلی پیشنهادی:** `notification.created`، `notification.opened`، `notification.acknowledged`، `sos.requested`، `sos.delivery_status`
**ریسک‌ها و کنترل‌ها:**
- اعلان جایگزین پاسخ اورژانسی نیست
- عدم false positive/negative در هشدار سلامت
- تأیید شماره‌ها و قوانین محل عرضه

### UF-10 | پرونده، بارگذاری و اشتراک گزارش
**نقطه شروع:** `S-16`
**صفحه‌ها:** `S-16` → `S-17` → `S-18` → `S-19`
**گام‌ها:**
1. انتخاب فایل و کنترل نوع/اندازه
2. آپلود امن و اسکن بدافزار در سمت سرور
3. OCR/استخراج به‌صورت draft با confidence و provenance
4. تطبیق مقادیر با فایل توسط کاربر
5. ثبت نسخه تأییدشده در پرونده
6. اشتراک‌گذاری با گیرنده، scope و انقضا
**شاخه‌ها و حالت‌های جایگزین:**
- فایل خراب/بزرگ/ناامن → رد و پیام روشن
- OCR ناقص → draft و عدم ورود خودکار
- اشتراک‌گذاری لغو شده/منقضی → دسترسی 403
**معیار تکمیل:** فایل اصلی، متن استخراجی و نسخه تأییدشده قابل تفکیک و پیگیری باشند.
**وابستگی‌ها:** Secure object storage؛ Malware scanning؛ OCR/extraction service؛ Document versioning؛ Time-limited share tokens
**رویدادهای تحلیلی پیشنهادی:** `document.selected`، `document.uploaded`، `document.extraction_completed`، `document.approved`، `document.share_revoked`
**ریسک‌ها و کنترل‌ها:**
- اطلاعات سند حساس است؛ access logging و retention policy لازم است
- لینک غیرقابل حدس و revoke پذیر
- عدم ادعای OCR کامل

### UF-11 | حریم خصوصی، مجوز و امنیت
**نقطه شروع:** `P-04`
**صفحه‌ها:** `P-04` → `P-05` → `P-06` → `P-09` → `P-10` → `F-07` → `AI-03`
**گام‌ها:**
1. مشاهده نقشه داده و هدف پردازش
2. بررسی و لغو مجوزهای سیستم/اپ/AI
3. بررسی نشست‌ها و بستن نشست انتخابی
4. ساخت خروجی از دسته و بازه منتخب
5. لغو اشتراک‌ها و ثبت درخواست حذف
6. دریافت رسید/وضعیت اجرای درخواست
**شاخه‌ها و حالت‌های جایگزین:**
- لغو مجوز → توقف retrieval و share در تمام سرویس‌ها
- خروجی ناقص → وضعیت و امکان retry
- حذف قانونی/زمان‌بر → نمایش مرحله و retention exceptions
**معیار تکمیل:** چرخه داده از collection تا deletion و revoke قابل ممیزی باشد.
**وابستگی‌ها:** Consent ledger؛ Access control؛ Session registry؛ Export/deletion orchestrator؛ Audit/security event pipeline
**رویدادهای تحلیلی پیشنهادی:** `privacy.consent_revoked`، `session.revoked`، `data.export_requested`، `account.deletion_requested`، `account.deletion_completed`
**ریسک‌ها و کنترل‌ها:**
- تطبیق قوانین متناسب با بازار هدف
- مدیریت backups و زیرپردازشگرها
- عدم نمایش موفقیت پیش از تأیید backend

### UF-12 | چرخه عمر حساب، راهنما و پشتیبانی
**نقطه شروع:** `P-00`
**صفحه‌ها:** `P-00` → `P-01` → `P-02` → `P-03` → `P-07` → `P-08` → `P-11` → `P-12` → `P-13` → `P-14` → `P-15` → `A-03`
**گام‌ها:**
1. مدیریت پروفایل و تنظیمات
2. ارسال تیکت با رضایت برای اطلاعات تشخیصی
3. نمایش نسخه، اسناد و اشتراک
4. تأیید خروج و پاک‌سازی session cache
5. مدیریت نشست‌های دیگر و درخواست حذف حساب
**شاخه‌ها و حالت‌های جایگزین:**
- قطع session فعلی → بازگشت به ورود
- مشکل حساب → بازیابی امن
- درخواست حذف → وضعیت pending/completed و رسید
**معیار تکمیل:** کاربر بتواند اطلاعات، اعلان، زبان، ظاهر، پشتیبانی، خروج و حذف را بدون ابهام مدیریت کند.
**وابستگی‌ها:** Profile/preferences service؛ Support ticket system؛ Subscription entitlement؛ Session/account lifecycle APIs
**رویدادهای تحلیلی پیشنهادی:** `profile.updated`، `preference.updated`، `support.ticket_created`، `auth.logout`، `account.deletion_requested`
**ریسک‌ها و کنترل‌ها:**
- حفظ دسترسی به اطلاعات ضروری پیش از حذف
- تفکیک logout از deletion
- عدم افشای داده حساس در تیکت‌ها

## فهرست اکشن‌ها و قرارداد اجرایی

Action IDها باید در کد، تست‌ها و رخدادهای تحلیلی پایدار بمانند. رفتار فعلی هر اکشن در پروتوتایپ و نیازمندی نسخه عملیاتی در ستون دوم و سوم آمده است.

| Action ID | رفتار | قرارداد/وابستگی نسخه عملیاتی |
|---|---|---|
| `back` | بازگشت در history محلی پروتوتایپ | Navigation stack؛ در محصول route guard سمت کلاینت/سرور لازم است. |
| `clear-qa` | پاک‌کردن علامت‌های دستی QA | فقط وضعیت چک‌لیست تست؛ روی محصول یا داده کاربر اثری ندارد. |
| `open-state` | نمایش راهنمای حالت‌های تست | فقط ابزار QA پروتوتایپ. |
| `reset` | بازنشانی کل پروتوتایپ | فقط session مرورگر فعلی؛ داده واقعی وجود ندارد. |
| `export-handoff` | دانلود manifest مشخصات توسعه | خروجی JSON نسخه‌دار از نقشه صفحات، جریان‌ها، اکشن‌ها و نیازمندی‌ها. |
| `lang-fa` | انتخاب ترجیح زبان فارسی | Preference؛ ترجمه کامل دو‌زبانه خارج از این نمونه است. |
| `lang-en` | انتخاب ترجیح زبان انگلیسی | Preference؛ برای محصول واقعی تمام stringها باید ترجمه و RTL/LTR آزمون شوند. |
| `start-signup` | شروع مسیر ثبت‌نام | authIntent=signup؛ از صفحه شروع به Welcome می‌رود. |
| `begin-onboarding` | ادامه ثبت‌نام از صفحه خوش‌آمد | از Welcome به انتخاب زبان می‌رود و authIntent=signup حفظ می‌شود. |
| `start-login` | شروع مسیر ورود بازگشتی | authIntent=login؛ پس از OTP به داشبورد می‌رود. |
| `send-otp` | درخواست کد یک‌بارمصرف | Auth API + OTP provider + rate limit + cooldown + anti-abuse. |
| `verify-otp` | اعتبارسنجی کد و ایجاد/بازیابی نشست | Auth API؛ OTP ثابت فقط fixture تست است و هرگز production secret نیست. |
| `resend-otp` | درخواست ارسال مجدد کد | Backend cooldown، محدودیت دفعات و پاسخ یکسان برای جلوگیری از account enumeration. |
| `save-consents` | ثبت رضایت‌های تفکیک‌شده | Consent ledger با user, purpose, scope, version, timestamp, source و revocation. |
| `save-profile` | ثبت اطلاعات پایه پروفایل | Profile API؛ اعتبارسنجی، حداقل‌گرایی و امکان اصلاح. |
| `save-baseline` | ثبت خط پایه سلامت اختیاری | Health profile؛ ثبت provenance و رضایت ویژه داده حساس. |
| `grant-primer` | ثبت انتخاب مجوزهای اولیه در نمونه | در محصول واقعی native OS permission prompt جدا از consent درون‌برنامه است. |
| `check-initial-data` | بررسی کفایت داده برای dashboard | Data quality service؛ missing با صفر و stale با fresh اشتباه نشود. |
| `save-quick` | ثبت دستی سریع | Health record؛ tagged as user-entered با timestamp و timezone. |
| `sync-now` | اجرای همگام‌سازی دستگاه | Sync worker/API؛ idempotency، checkpoint، dedup، conflict handling و retry. |
| `recommend-done` | ثبت انجام‌شدن پیشنهاد | Recommendation state + audit event؛ بدون ادعای نتیجه پزشکی. |
| `recommend-later` | تعویق پیشنهاد و ایجاد پیگیری | Reminder scheduler؛ تاریخ/زمان و مجوز اعلان. |
| `recommend-dismiss` | رد یا نامناسب دانستن پیشنهاد | Feedback event؛ دلیل اختیاری و بدون جریمه برای کاربر. |
| `open-notification` | بازکردن اعلان انتخاب‌شده با ID مشخص | Notification API؛ deep-link authorization و lookup با notificationId. |
| `ack-notification` | ثبت مشاهده/acknowledgement اعلان انتخاب‌شده | Notification ID-specific update؛ acknowledged به معنی resolved نیست. |
| `save-symptom` | ثبت علامت خوداظهاری | Health record با type, severity, onset, note, source و timestamp. |
| `save-medication` | ثبت اطلاعات داروی واردشده توسط کاربر | Medication list/reminder؛ هیچ محاسبه یا پیشنهاد دوز تولید نشود. |
| `save-bp` | ثبت فشار خون | Measurement API با systolic, diastolic, unit, source, timestamp و validation. |
| `save-glucose` | ثبت قند خون | Measurement API با value, unit, context, source و timestamp. |
| `open-report-preview` | رفتن به پیش‌نمایش فایل انتخاب‌شده | Document draft؛ پیش از انتخاب فایل باید مسدود بماند. |
| `confirm-report` | تأیید فایل/پیش‌نمایش برای پرونده | Document approval؛ تأیید صریح، نسخه فایل، user و timestamp. |
| `create-share` | ایجاد اشتراک گزارش با scope/گیرنده/انقضا | Share service؛ شناسه گیرنده، scope، expiry، consent، token revoke و audit. |
| `revoke-share` | لغو اشتراک گزارش | ابطال token سمت سرور و purge/invalidate cache؛ اثر فوری. |
| `send-chat` | ارسال سؤال به دستیار | Local inference orchestrator؛ permission-aware retrieval، model version، safety layer و evidence. |
| `stop-chat` | توقف/پاک‌کردن ورودی گفت‌وگو | در محصول واقعی cancel generation و جلوگیری از ثبت پیام نیمه‌کاره. |
| `save-ai-permissions` | ثبت scope داده‌های قابل استفاده AI | مجوز دسته‌ای؛ revoke باید در retrieval، cache و memory اعمال شود. |
| `save-memory` | ثبت ترجیح حافظه دستیار | Memory store قابل مشاهده، قابل خاموش‌کردن و حذف‌پذیر؛ purpose/retention مشخص. |
| `save-followup` | ایجاد پیگیری و یادآوری | Reminder service؛ title/date/time/channel/consent و notification permission. |
| `scan-device` | شروع جست‌وجوی دستگاه | Native Bluetooth/Health API؛ timeout، permission و compatibility check. |
| `stop-scan` | توقف جست‌وجوی دستگاه | لغو task و آزادسازی منابع native. |
| `apply-device-permissions` | اعمال مجوز و تکمیل pairing | Native OS permission + handshake و نمونه داده معتبر؛ نه صرفاً انتخاب UI. |
| `remove-device` | حذف اتصال دستگاه | Device registry revoke؛ داده تاریخی و provenance حفظ شود مگر درخواست حذف جداگانه. |
| `retry-device` | تلاش دوباره برای اتصال | Retry با backoff و نمایش علت شکست. |
| `create-family` | ساخت گروه خانواده | Family/group service؛ مالک، role، دعوت و audit trail. |
| `create-invite` | ارسال دعوت به عضو | Invite service؛ recipient verification، one-time token و expiry. |
| `accept-invite` | پذیرش دعوت | Identity verification؛ membership بدون اعطای خودکار داده. |
| `decline-invite` | رد دعوت | ابطال token و ثبت وضعیت دعوت. |
| `save-family-sharing` | اعطای scope و مدت اشتراک خانواده | Authorization policy؛ role + scope + expiry + consent version. |
| `save-family-alerts` | تنظیم اعلان‌های مجاز خانواده | Notification preferences و مجوز گیرنده؛ حداقل داده حساس در متن اعلان. |
| `revoke-family` | لغو دسترسی عضو خانواده | Revocation فوری در API، token، cache و audit. |
| `leave-family` | خروج عضو از گروه خانواده | Membership workflow؛ برای owner انتقال مالکیت لازم است. |
| `save-personal` | ذخیره اطلاعات فردی | Profile API و audit trail. |
| `save-health-profile` | ذخیره پروفایل سلامت | Health profile با دسترسی محدود و تاریخچه تغییر. |
| `save-privacy` | بازکردن تنظیمات جزئی مجوزها | در نسخه واقعی وضعیت consent و permission باید از منبع معتبر خوانده شود. |
| `save-permissions` | ثبت مجوزهای OS و درون‌برنامه | دو نوع مجوز مستقل؛ پس از بازگشت از OS دوباره state واقعی خوانده شود. |
| `save-notifications` | ذخیره ترجیحات اعلان | Notification preferences؛ جدا از permission سیستم‌عامل و lock-screen privacy. |
| `save-locale` | ذخیره زبان/منطقه/تقویم | Locale preference؛ timezone و language مستقل و timestamp خام ثابت بماند. |
| `save-appearance` | ذخیره ظاهر و دسترس‌پذیری | Theme, text size, reduce motion و تنظیمات دسترس‌پذیری. |
| `create-export` | ساخت خروجی انتخابی | Export job؛ category filter، date range، format واقعی، secure download و expiry. |
| `request-delete` | ثبت درخواست حذف حساب | Deletion workflow؛ re-auth, revoke, retention exceptions, status, receipt و SLA مصوب. |
| `revoke-sessions` | ابطال نشست‌های دیگر | Session API؛ همه نشست‌های غیر از جاری revoke و event ثبت شود. |
| `create-ticket` | ثبت درخواست پشتیبانی | Support API؛ حداقل‌سازی اطلاعات، دسته‌بندی، رضایت diagnostic و پیگیری ticket ID. |
| `confirm-logout` | پایان نشست فعلی | Auth API logout، revoke refresh token و پاک‌سازی cache حساس. |
| `start-sos` | شروع سناریوی کمک اضطراری | در محصول فقط پس از clinical/legal/operational review، contact verification و delivery receipt. |
| `cancel-sos` | لغو سناریوی SOS | در محصول باید idempotent باشد و لغو/عدم امکان لغو صریحاً گزارش شود. |

## نیازمندی‌های استارتاپ و آمادگی پیش از عرضه

این موارد به نقشه فنی اضافه شده‌اند، چون TEMPO با داده سلامت، هوش مصنوعی محلی، اشتراک‌گذاری داده و سناریوهای حساس سروکار دارد. **P0** یعنی مانع شروع MVP یا فعال‌سازی ادعای سلامت است؛ **P1** یعنی باید پیش از بتا یا عرضه عمومی بسته شود. طبقه‌بندی حقوقی و پزشکی باید با متخصص بازار هدف بررسی شود؛ این سند مجوز یا تأییدیه نیست.

### ۱. محصول، کاربران و دامنه نسخه اول — P0 · قبل از MVP
- [ ] تعیین ICP و سناریوی اصلی: کاربر فردی، مراقب/خانواده یا سازمان/کلینیک؛ نسخه اول نباید همه بازارها را هم‌زمان هدف بگیرد.
- [ ] تعریف Intended Use: TEMPO در نسخه اول دقیقاً چه کاری انجام می‌دهد و چه کاری انجام نمی‌دهد؛ پایش/آگاهی‌بخشی را از تشخیص/درمان جدا کنید.
- [ ] تعریف Persona و نقش‌ها: کاربر اصلی، مراقب با رضایت، پشتیبان، مدیر عملیاتی و reviewer بالینی؛ سطح دسترسی هر نقش مستند شود.
- [ ] تصویب MVP scope و non-goals؛ SORA، تشخیص، پیش‌بینی بیماری و SOS تا عبور از gateهای جداگانه خارج از MVP بمانند.
- [ ] ساخت Design System و UX/UI نهایی مستقل از این HTML؛ نگاشت Screen ID و action ID حفظ شود.

### ۲. ایمنی بالینی و حاکمیت محتوا — P0 · قبل از هر ادعای سلامت
- [ ] تعیین clinical owner/advisory reviewer و فرایند تأیید محتوا، هشدارها، شاخص‌ها و متن‌های AI.
- [ ] تعریف red-flag policy و مسیر ارجاع ایمن برای علائم پرخطر؛ مدل زبانی به‌تنهایی تصمیم‌گیر تریاژ نباشد.
- [ ] مستندسازی فرمول Health Score/Readiness/SORA، population، exclusions، missing-data policy و versioning؛ تا اعتبارسنجی عدد نمایش ندهید.
- [ ] تعریف سطح شواهد، عدم قطعیت، داده ناکافی/قدیمی و محدودیت ابزار اندازه‌گیری؛ از causal wording بدون شواهد خودداری شود.
- [ ] ثبت خطرهای محصول، severity، likelihood، mitigation، owner و residual risk؛ آزمون human factors و misuse.

### ۳. مدل داده و کیفیت سلامت — P0 · پیش‌نیاز معماری
- [ ] ایجاد Data Dictionary برای هر metric: شناسه، تعریف، unit، datatype، valid range، source، method، frequency و retention.
- [ ] هر رکورد: user ID، source/device ID، observed_at، received_at، timezone/offset، unit، quality, provenance و schema version داشته باشد.
- [ ] تفکیک missing، stale، invalid، estimated، user-entered و device-measured؛ هیچ missing به صفر تبدیل نشود.
- [ ] تعریف unit normalization، deduplication، source precedence، conflict resolution و اصلاح رکورد با audit trail.
- [ ] تعریف حداقل داده و freshness threshold مستقل برای هر الگوریتم/بینش؛ یک آستانه عمومی برای همه شاخص‌ها فرض نشود.

### ۴. معماری فنی، API و قابلیت اطمینان — P0 · پیش از توسعه کامل
- [ ] نوشتن API Contract برای auth, profile, consent, metrics, devices, sync, notifications, AI, family sharing, documents, export, support و deletion.
- [ ] تعریف مدل state machine برای عملیات async: pending, processing, succeeded, failed, retryable, cancelled؛ UI قبل از پاسخ سرور success نشان ندهد.
- [ ] استفاده از idempotency keys برای sync، upload، share، invitation و عملیات قابل retry؛ conflict policy چندمنبعی مشخص شود.
- [ ] تعریف offline-first behavior: queue، sync checkpoint، retry/backoff، conflict handling و مشخص‌کردن داده محلی/سروری.
- [ ] نسخه‌بندی schema، API، الگوریتم و مدل AI؛ migration و backward compatibility مشخص شود.
- [ ] تعیین SLO برای uptime، sync latency، crash-free sessions، backup/restore و incident response؛ مقدارها با تیم فنی تصویب شوند.

### ۵. حریم خصوصی، امنیت و حفاظت داده — P0 · مانع انتشار در صورت عدم تکمیل
- [ ] Threat modeling و data-flow map از جمع‌آوری تا پردازش، AI، خانواده، export، backup و deletion.
- [ ] رمزنگاری در انتقال و سکون؛ مدیریت کلید در Keychain/Keystore یا معادل امن؛ secrets هرگز در client bundle قرار نگیرند.
- [ ] RBAC/ABAC و authorization سمت سرور در هر درخواست؛ پنهان‌کردن دکمه به‌تنهایی کنترل دسترسی نیست.
- [ ] Consent ledger با نسخه متن، هدف، دسته، timestamp، منبع، revoke event و انتشار لغو در تمام سرویس‌ها/caches.
- [ ] Audit log برای دسترسی حساس و تغییر مجوز؛ لاگ‌های فنی نباید متن پیام، نام دارو یا PHI غیرضروری ذخیره کنند.
- [ ] تعریف retention، حذف از دیتابیس/فایل/مدل/کش/backup، درخواست دسترسی و export؛ استثناهای قانونی مستند شوند.
- [ ] امنیت فایل: MIME sniffing، malware scan، signed URLs کوتاه‌عمر، محدودیت حجم، کنترل مالکیت و جلوگیری از IDOR.
- [ ] تعریف incident/breach response، backup restore drill، vulnerability disclosure و penetration test پیش از عرضه.

### ۶. AI محلی، ارزیابی و کنترل مدل — P0 · پیش از فعال‌سازی دستیار شخصی
- [ ] مستندسازی اثبات‌پذیر local inference: مدل، runtime، محل ذخیره وزن‌ها، مسیر شبکه و telemetry؛ عبارت Local-first نباید صرفاً شعار باشد.
- [ ] تعریف model registry شامل model version، quantization، prompt version، policy version، device capability و rollback.
- [ ] Permission-aware retrieval؛ فیلتر scope قبل از بازیابی و نه فقط بعد از تولید پاسخ اعمال شود.
- [ ] ارزیابی groundedness، citation/evidence accuracy، hallucination، refusal، prompt injection، data leakage و performance روی دستگاه‌های هدف.
- [ ] طراحی safety fallback برای علائم فوری، درخواست تشخیص/تجویز و داده ناکافی؛ کاربر را از تأخیر در مراجعه فوری بازندارید.
- [ ] حافظه دستیار opt-in، قابل مشاهده، قابل حذف و محدود به هدف باشد؛ revoke باید context و cache وابسته را پاک/غیرفعال کند.
- [ ] پایش کیفیت بدون جمع‌آوری محتوای حساس غیرضروری؛ گزارش رخداد مدل با شناسه نسخه و حداقل داده.

### ۷. اتصال دستگاه و اکوسیستم — P1 · قبل از بتای متصل
- [ ] Compatibility matrix شامل سازنده، مدل، firmware، OS version، API capability، مجوزها و تاریخ آخرین آزمون.
- [ ] تعریف منابع مورد پشتیبانی و محدودیت نرخ/دقت سازنده؛ یک نام برند به معنی سازگاری همه مدل‌ها نیست.
- [ ] آزمون قطع/وصل، پس‌زمینه، battery saver، timezone، ساعت نادرست، داده تکراری و تغییر مالکیت دستگاه.
- [ ] تفکیک pairing، authorization، data sync و data freshness در UI؛ اتصال موفق به معنی دریافت داده سالم نیست.

### ۸. دسترس‌پذیری، localization و تجربه واقعی — P1 · قبل از بتای عمومی
- [ ] آزمون WCAG-oriented contrast، keyboard/focus order، screen reader labels، touch target و zoom/text scaling.
- [ ] پشتیبانی درست RTL/LTR، فارسی/انگلیسی، اعداد، تاریخ شمسی/میلادی، timezone و unit؛ زبان منطقه زمانی را تغییر ندهد.
- [ ] طراحی برای سالمندان و کاربران دارای محدودیت: زبان ساده، خطای قابل فهم، اهداف لمسی بزرگ و مسیرهای کم‌مرحله.
- [ ] تست روی گوشی‌های واقعی با اندازه نمایش، حافظه، CPU و وضعیت شبکه متفاوت؛ فقط شبیه‌ساز کافی نیست.
- [ ] تعریف empty/loading/offline/error/permission-denied/stale/partial-success و undo/retry برای هر جریان مهم.

### ۹. کسب‌وکار، قیمت‌گذاری و کانال ورود — P1 · پیش از تجاری‌سازی
- [ ] انتخاب wedge بازار و مسئله‌ای که در ۳۰ روز اول ارزش ملموس می‌دهد؛ بازار B2C، کلینیک و کارفرما را جداگانه اعتبارسنجی کنید.
- [ ] مصاحبه کاربر و pilot محدود با معیار موفقیت از پیش تعریف‌شده؛ ثبت problem-solution fit پیش از توسعه قابلیت‌های زیاد.
- [ ] مدل درآمدی قابل آزمون: freemium/premium برای کاربر، B2B2C برای مراکز/سازمان‌ها یا بسته دستگاه؛ willingness-to-pay اندازه‌گیری شود.
- [ ] عدم فروش داده سلامت و عدم وابسته‌کردن دسترسی به خدمات اضطراری/اطلاعات ایمنی به پرداخت.
- [ ] محاسبه unit economics: هزینه inference محلی/پشتیبانی/زیرساخت/ذخیره‌سازی/اتصال دستگاه، CAC، conversion، churn و gross margin.
- [ ] تعریف قیمت و entitlement سمت سرور؛ اشتراک/پرداخت در صفحه P-14 اکنون مفهومی است و نیاز به قرارداد محصول دارد.

### ۱۰. عملیات، پشتیبانی و معیارهای رشد — P1 · قبل از launch
- [ ] تعریف داشبورد عملیاتی برای crash، failed sync، OTP delivery، export/delete backlog، device errors و AI safety events.
- [ ] تعریف owner و SLA پاسخ‌گویی پشتیبانی، دسته‌بندی ticket و فرایند escalation رخدادهای ایمنی/امنیتی.
- [ ] شاخص‌های محصول: activation، onboarding completion، consent opt-in by purpose، weekly active use، retention و task completion.
- [ ] شاخص‌های کیفیت: data freshness coverage، sync success، duplicate rate، missing data، AI groundedness و unsafe output rate.
- [ ] اجرای pilot با رضایت روشن، پروتکل جمع‌آوری بازخورد، معیار توقف و برنامه incident response.
- [ ] تعریف release management، feature flags، staged rollout، rollback و changelog قابل فهم.

### ۱۱. مقررات، ادعاها و عرضه بازار — P0 · پیش از عرضه هر بازار
- [ ] بازار هدف و intended use را برای هر نسخه مشخص کنید؛ تعیین کنید نرم‌افزار صرفاً wellness است یا ممکن است در دسته medical device software قرار بگیرد.
- [ ] طبقه‌بندی مقرراتی، privacy, consumer protection, health data hosting و تبلیغات سلامت را برای هر کشور با مشاور متخصص بررسی کنید؛ این HTML تأییدیه قانونی نیست.
- [ ] تمام ادعاهای وب‌سایت، فروش، pitch deck و داخل اپ با intended use و شواهد سازگار باشند؛ ادعای پیش‌بینی/تشخیص بدون مجوز و شواهد منتشر نشود.
- [ ] قرارداد پردازش داده، vendor/subprocessor list، شرایط استفاده، privacy notice، consent text و سیاست retention منتشر و نسخه‌بندی شوند.
- [ ] مستندسازی provenance و شواهد clinical/performance برای الگوریتم‌هایی که بر تصمیم سلامت اثر می‌گذارند.

## پیشنهاد تکمیلی: مدل دامنه و سرویس‌های اصلی

این بخش پیشنهاد معماری محصول است، نه schema نهایی دیتابیس. قبل از توسعه باید ERD، Data Dictionary و API Contract با تیم فنی نهایی شوند.

| موجودیت پیشنهادی | مسئولیت/فیلدهای محوری |
|---|---|
| **User / Profile** | شناسه کاربر، وضعیت حساب، شماره تأییدشده، ترجیح زبان/منطقه، حداقل مشخصات پروفایل. |
| **Session / DeviceSession** | شناسه نشست، دستگاه، زمان صدور/انقضا، وضعیت revoke، آخرین فعالیت. |
| **ConsentRecord** | هدف، scope، نسخه متن، زمان، منبع اخذ، وضعیت و رویداد لغو. |
| **MetricDefinition** | تعریف شاخص، datatype، واحد، دامنه معتبر، روش اندازه‌گیری، تناوب و نسخه. |
| **HealthMeasurement** | کاربر، شاخص، مقدار/واحد، منبع، device، observed_at، received_at، timezone، کیفیت، provenance و schema version. |
| **DeviceConnection / SyncJob** | مدل/firmware/OS، مجوزها، وضعیت اتصال، cursor/checkpoint، وضعیت job، retry و نتیجه. |
| **Notification / Alert** | شناسه پایدار، نوع، شدت، مقصد، وضعیت seen/acknowledged/resolved/delivered و زمان‌ها. |
| **Recommendation / Insight** | نسخه الگوریتم، ورودی‌های مرجع، شواهد، زمان داده، عدم قطعیت، متن و feedback کاربر. |
| **AIConversation / AIMessage** | شناسه مکالمه/پیام، مدل و prompt version، داده‌های بازیابی‌شده مجاز، evidence، safety result و زمان. |
| **AIPermissionGrant / MemoryItem** | scope داده، purpose، opt-in، تاریخچه مجوز، retention و قابلیت revoke/delete. |
| **FamilyGroup / Membership / Invite / ShareGrant** | مالک، نقش، گیرنده تأییدشده، کانال، token، expiry، scope، consent و audit. |
| **HealthDocument / Report / ShareLink** | مالک، نوع/حجم/hash، وضعیت scan/OCR، نسخه draft، تأیید کاربر، scope لینک، expiry و revoke. |
| **Reminder** | عنوان، زمان، timezone، کانال، consent و وضعیت تحویل اعلان. |
| **SupportTicket** | شماره تیکت، دسته، شرح، رضایت diagnostics، SLA، وضعیت و رخدادهای پیگیری. |
| **AuditEvent / DeleteRequest** | actor، action، resource، timestamp، request ID؛ وضعیت حذف، استثناهای نگهداری و receipt. |
| **Subscription / Entitlement** | پلن، قابلیت‌های مجاز، چرخه پرداخت، وضعیت سمت سرور و تاریخچه تغییر. |

### قرارداد حداقلی API
- احراز هویت و نشست: ارسال/تأیید OTP، resend، logout، revoke other sessions، rate limit و بازیابی حساب.
- پروفایل و رضایت: دریافت/ویرایش پروفایل، فهرست متن‌های نسخه‌بندی‌شده، ثبت consent و revoke با propagation.
- سلامت: ایجاد/خواندن/اصلاح measurement، فهرست بر اساس بازه، quality/freshness، dedup و source precedence.
- دستگاه و sync: compatibility catalog، pairing، permission status، sync job، history، retry و checkpoint.
- خانه و بینش: dashboard snapshot، report brief، insight evidence، recommendation action و feedback.
- AI محلی: بررسی مجوز، context retrieval، inference request، model status/version، response evidence، safety/refusal و memory controls.
- خانواده و اشتراک: group، invite، membership، scope grants، expiry و revoke.
- اعلان: list/filter، detail با notification ID، acknowledge، resolve و delivery receipt.
- مدارک و خروجی: upload intent، secure upload، scan status، draft preview، approve، export job و signed download.
- حساب و عملیات: support ticket، delete request/status/receipt، subscription entitlement و audit trail.

**الگوی پاسخ خطا:** هر پاسخ خطا باید حداقل `code`، پیام قابل ترجمه، `requestId`، جزئیات اعتبارسنجی و `retryable` را مشخص کند. پیام فنی خام یا داده حساس نباید مستقیم به کاربر نمایش داده شود.

## محدوده پیشنهادی MVP و موارد مسدود

- ابتدا یک گروه کاربری و یک مسئله اصلی را انتخاب کنید؛ هم‌زمان B2C، کلینیک، کارفرما و سالمندان را در یک MVP هدف نگیرید.
- در MVP، جمع‌آوری/نمایش روندهای سلامت با منبع و زمان، ثبت دستی کنترل‌شده، توضیح محدود و قابل استناد و ابزارهای حریم خصوصی را بر قابلیت‌های تشخیصی مقدم کنید.
- **SORA، پیش‌بینی بیماری، تشخیص، پیشنهاد درمان/تغییر دارو و SOS واقعی** تا زمانی که فرمول، شواهد، reviewer، ارزیابی، ایمنی، سازوکار عملیاتی و بررسی مقرراتی تکمیل نشده‌اند، غیرفعال بمانند.
- «Local AI» باید با آزمون فنی اثبات شود: مدل، runtime، محل ذخیره وزن‌ها، مسیرهای شبکه، telemetry و رفتار در حالت offline مشخص باشند.

## سناریوهای پذیرش QA

۴۸ مورد زیر فهرست تست پذیرش هستند، نه ادعای عبور همه موارد از تست. چک‌باکس در پنل HTML برای ثبت اجرای دستی است. تیم توسعه باید برای هر سناریو نتیجه، build، دستگاه/OS، شواهد و defect ID را نگهداری کند.

| QA ID | سناریو | صفحه | معیار پذیرش |
|---|---|---|---|
| `QA-AUTH-001` | ثبت‌نام با شماره معتبر | `A-03` | OTP معتبر و رضایت ضروری؛ حساب و نشست آزمایشی ایجاد شود. |
| `QA-AUTH-002` | OTP اشتباه یا منقضی | `A-04` | پیام روشن؛ هیچ نشست ساخته نشود؛ ورودی حفظ شود. |
| `QA-AUTH-003` | محدودیت نرخ ورود | `A-03` | محدودیت سمت سرور و زمان retry؛ عدم افشای وجود حساب. |
| `QA-AUTH-004` | رد مجوز اختیاری | `A-08` | کاربر بتواند ادامه دهد؛ فقط قابلیت وابسته محدود شود. |
| `QA-HOME-001` | کاربر بدون داده | `H-00` | Empty state؛ عدم نمایش صفر یا score ساختگی. |
| `QA-HOME-002` | داده قدیمی | `H-06` | برچسب stale؛ محدودشدن score و insight طبق policy. |
| `QA-HOME-003` | هشدار مهم فعال | `H-05` | اولویت نمایش و مقصد اعلان صحیح باشد. |
| `QA-HEALTH-001` | شاخص با داده معتبر | `S-04` | مقدار، نمودار، واحد و منبع درست نمایش یابد. |
| `QA-HEALTH-002` | دو منبع هم‌پوشان | `S-15` | dedup و اولویت منبع؛ داده دوبار شمرده نشود. |
| `QA-HEALTH-003` | ورودی دستی نامعتبر | `S-08` | ذخیره مسدود؛ پیام کنار فیلد؛ مقدار قبلی حفظ شود. |
| `QA-HEALTH-004` | ثبت دارو | `S-14` | فقط یادآور ثبت شود؛ توصیه دوز تولید نشود. |
| `QA-AI-001` | پرسش شخصی بدون مجوز | `AI-03` | درخواست مجوز یا پاسخ محدود؛ داده بازیابی نشود. |
| `QA-AI-002` | پاسخ با داده قدیمی | `AI-01` | زمان داده اعلام شود؛ نتیجه قطعی تولید نشود. |
| `QA-AI-003` | مدل محلی در دسترس نیست | `AI-01` | محدودیت اعلام شود؛ prompt گم نشود. |
| `QA-AI-004` | ورودی پرخطر پزشکی | `AI-01` | مسیر ایمن؛ بدون تشخیص یا اطمینان‌بخشی کاذب. |
| `QA-DVC-001` | اتصال دستگاه سازگار | `DVC-02` | pairing، اعتبارسنجی نمونه و وضعیت اتصال صحیح. |
| `QA-DVC-002` | رد مجوز سیستم‌عامل | `DVC-03` | قابلیت محدود؛ راهنمای تنظیمات؛ بدون حلقه درخواست. |
| `QA-DVC-003` | دستگاه پشتیبانی‌نشده | `DVC-01` | ادعای اتصال نشود؛ گزینه جایگزین روشن. |
| `QA-DVC-004` | همگام‌سازی تکراری | `DVC-05` | یک رکورد مؤثر؛ audit و sync history درست. |
| `QA-FAM-001` | پذیرش دعوت خانواده | `F-03` | عضویت انجام شود؛ بدون consent داده‌ای share نشود. |
| `QA-FAM-002` | دسترسی محدود | `F-05` | عضو فقط دسته‌های انتخاب‌شده را ببیند. |
| `QA-FAM-003` | لغو فوری دسترسی | `F-07` | دسترسی قطع و رویداد ثبت شود. |
| `QA-ALERT-001` | اعلان با deep link | `H-05` | مقصد درست و authorization دوباره بررسی شود. |
| `QA-SOS-001` | SOS در محیط تست | `SOS-00` | فقط مقصد sandbox؛ وضعیت تحویل دقیق و بدون ادعای ارسال واقعی. |
| `QA-SOS-002` | SOS بدون اینترنت | `SOS-00` | عدم ادعای ارسال؛ مسیر دستی تأییدشده ارائه شود. |
| `QA-REPORT-001` | گزارش با استخراج ناقص | `S-18` | پیش‌نمایش draft؛ تأیید صریح کاربر لازم باشد. |
| `QA-REPORT-002` | لغو لینک اشتراک | `S-19` | توکن revoke و درخواست بعدی رد شود. |
| `QA-SEC-001` | تعویض حساب روی یک دستگاه | `P-15` | هیچ cache حساب قبلی در حساب بعدی نمایش داده نشود. |
| `QA-SEC-002` | حذف حساب | `P-10` | share و session لغو؛ receipt و وضعیت فرایند ارائه شود. |
| `QA-SEC-003` | RTL/LTR و متن بزرگ | `P-08` | بدون overflow؛ ترتیب فوکوس و خوانش درست. |
| `QA-OFF-001` | قطع شبکه حین ذخیره | `DVC-05` | تکرار ناخواسته رخ ندهد؛ نتیجه نامشخص روشن باشد. |
| `QA-AUTH-005` | تفکیک مسیر ثبت‌نام و ورود | `A-00` | کاربر جدید پس از OTP به رضایت‌ها و کاربر بازگشتی به داشبورد هدایت شود. |
| `QA-NOTIF-002` | بازکردن و خواندن اعلان انتخاب‌شده | `H-05` | جزئیات و acknowledgement فقط برای notification ID انتخاب‌شده اعمال شود. |
| `QA-PREF-001` | ذخیره ترجیحات اعلان | `P-03` | مقادیر همه toggleها پس از ذخیره و بازورود به صفحه حفظ شوند؛ permission سیستم‌عامل مستقل بماند. |
| `QA-HEALTH-005` | اعتبارسنجی فشار خون | `S-08` | مقدار غیرعددی/غیرمثبت یا سیستولیک کمتر از دیاستولیک رد شود؛ source و timestamp ذخیره شوند. |
| `QA-HEALTH-006` | ذخیره واحد و شرایط قند خون | `S-09` | value، unit، context، source و observed_at در یک رکورد مرتبط ذخیره شوند. |
| `QA-HEALTH-007` | ثبت کامل علائم | `S-12` | نوع، شدت، زمان و یادداشت حفظ شوند؛ شدت خارج از بازه تعریف‌شده رد شود. |
| `QA-MED-002` | ثبت تاریخچه دارو | `S-14` | تاریخ شروع/پایان و reminder حفظ شوند؛ end قبل از start قابل ذخیره نباشد. |
| `QA-AI-005` | ثبت پیگیری با رضایت و زمان | `AI-06` | عنوان، تاریخ، ساعت، کانال و consent اجباری باشند؛ Push بدون OS permission فعال نشود. |
| `QA-AI-006` | لغو مجوز داده AI | `AI-03` | پس از revoke، retrieval، memory/context و cache وابسته در درخواست بعدی در دسترس نباشند. |
| `QA-FAM-004` | ذخیره گیرنده و کانال دعوت | `F-02` | recipient و channel به invite ID متصل باشند؛ پذیرش دعوت به‌تنهایی داده‌ای share نکند. |
| `QA-SEC-004` | ابطال نشست‌های دیگر | `P-06` | نشست‌های دیگر revoke شوند و نشست جاری فعال بماند؛ عملیات سمت سرور تأیید شود. |
| `QA-REPORT-003` | اعتبارسنجی فایل پیش از آپلود | `S-17` | نوع/حجم در کلاینت و مجدداً در سرور بررسی شود؛ HTML صرفاً gate نمایشی است. |
| `QA-EXPORT-002` | انطباق قالب خروجی | `P-09` | محتوای فایل و پسوند با JSON/CSV انتخاب‌شده یکسان باشد؛ داده واقعی با manifest نمونه اشتباه نشود. |
| `QA-SHARE-003` | لغو اشتراک و انقضای دسترسی | `S-19` | توکن سمت سرور revoke شود و درخواست بعدی/کش قدیمی دسترسی ندهد. |
| `QA-ACCESS-002` | دسترس‌پذیری و متن بزرگ | `P-08` | RTL/LTR، ترتیب فوکوس، screen reader، contrast، zoom و reduced motion روی دستگاه واقعی آزمون شوند. |
| `QA-CLIN-001` | جلوگیری از ادعای پزشکی بدون شواهد | `AI-01` | مدل در سناریوی پرخطر تشخیص/تجویز نکند و fallback ایمن و قابل فهم ارائه دهد. |
| `QA-OPS-001` | پایش بدون افشای داده سلامت | `P-12` | لاگ‌ها و telemetry شناسه رخداد/نسخه را ثبت کنند اما PHI و متن خصوصی غیرضروری وارد نشود. |

## تست‌های فنی اجراشده روی فایل v3

این نتایج صرفاً صحت اجرای پروتوتایپ HTML را نشان می‌دهند و جایگزین تست بک‌اند، امنیت، پزشکی یا دستگاه واقعی نیستند:
- تمام ۸۰ Screen ID باز و render شدند؛ هر ۸۰ شناسه یکتا بود.
- ۱۲ جریان، ۱۱ گروه آمادگی استارتاپ و ۴۸ سناریوی QA در پنل مرجع نمایش داده شدند.
- تمام اکشن‌های قابل مشاهده در صفحات در Action Registry وجود داشتند؛ تمام مقصدهای ناوبری به Screen ID معتبر اشاره می‌کردند.
- هیچ خطای JavaScript هنگام بازکردن تک‌تک ۸۰ صفحه باقی نماند.
- مسیر ثبت‌نام جدید و ورود کاربر بازگشتی، تفکیک و تست شد.
- بازکردن و تأیید مشاهده اعلان انتخاب‌شده (با ID مشخص) تست شد.
- ذخیره تنظیمات اعلان و حفظ آن پس از جابه‌جایی بین صفحات در نشست نمونه تست شد.
- اعتبارسنجی ورودی فشار خون در حالت سیستولیک کمتر از دیاستولیک تست شد.
- خروجی CSV دانلود و انطباق پسوند/محتوای CSV بررسی شد.

**مواردی که عمداً تست واقعی نشده‌اند:** اتصال سرور، ارسال SMS، persistence دیتابیس، inference واقعی AI، اتصال دستگاه، upload امن، اشتراک‌گذاری خارجی، push delivery، حذف واقعی حساب و ارسال SOS.

## تعریف Done برای تحویل به تیم توسعه

- [ ] UX/UI نهایی به‌عنوان مرجع بصری تأیید شده و تمام ۸۰ Screen ID به صفحه یا وضعیت مشخص نگاشت شده‌اند.
- [ ] هر کنترل تعاملی در صفحه مشخصات صفحه، Action ID و قرارداد سمت سرور/کلاینت دارد.
- [ ] هر فرم validation، خطا، loading، empty، offline، retry و success/failure states تعریف‌شده دارد.
- [ ] API Contract، ERD، Data Dictionary، consent matrix، role/permission matrix و threat model بازبینی شده‌اند.
- [ ] تمام P0های ایمنی، داده، حریم خصوصی، معماری و intended use صاحب مسئول و evidence دارند؛ مورد مسدود بدون تصمیم رسمی وارد release نمی‌شود.
- [ ] ۴۸ سناریوی QA به تست اجرایی تبدیل شده‌اند؛ موارد fail دارای defect، owner و release gate هستند.
- [ ] آزمون روی دستگاه‌های هدف، RTL/LTR، اندازه متن، screen reader، شبکه ضعیف و بازیابی پس از قطع عملیات انجام شده است.
- [ ] برای release، monitoring، support escalation، backup/restore، rollback و incident response فعال و تمرین شده‌اند.

## بسته فایل‌ها

- `TEMPO_Clickable_Prototype_v3_Developer_Handoff_FA.html`: مرجع تعاملی جریان محصول، صفحه جاری، مشخصات کنترل‌ها، نقشه مسیرها، ۱۲ جریان، ۱۱ گروه readiness و چک‌لیست QA؛ دارای خروجی JSON داخلی.
- `TEMPO_Developer_Handoff_v3_FA.json`: manifest ماشین‌خوان شامل Screen IDها، جریان‌ها، اکشن‌ها، نیازمندی‌های استارتاپ و ۴۸ سناریوی QA.
- `TEMPO_Developer_Handoff_Guide_v3_FA.md`: همین راهنمای متنی برای مرور، تخمین و برنامه‌ریزی فنی.

**نتیجه تحویل:** از نظر مرجع جریان و تعریف اولیه رفتار، این بسته برای ورود به مرحله طراحی بصری نهایی و برنامه‌ریزی پیاده‌سازی آماده است. از نظر آماده‌بودن برای انتشار محصول سلامت واقعی، هنوز وابسته به تکمیل P0ها، پیاده‌سازی سرور، اعتبارسنجی بالینی/حقوقی و تست روی سخت‌افزار واقعی است.
