// TEMPO Persian (fa) string catalog. Every user-visible string lives here;
// components must not contain string literals.
// Nested keys + `as const` keep the `t()` helper type-safe: unknown keys fail
// at compile time.

export const fa = {
  common: {
    appName: 'تمپو',
    save: 'ذخیره',
    cancel: 'لغو',
    done: 'انجام شد',
    back: 'بازگشت',
    continue: 'ادامه',
    close: 'بستن',
    ok: 'تایید',
    yes: 'بله',
    no: 'خیر',
    loading: 'در حال بارگذاری…',
    saving: 'در حال ذخیره‌سازی…',
    success: 'موفقیت آمیز بود',
    error: 'خطا',
    empty: 'داده‌ای برای نمایش وجود ندارد.',
    notAvailable: 'در دسترس نیست.',
    unknown: 'نامشخص',
    retry: 'تلاش دوباره',
    separator: '، ',
  },
  otp: {
    cell: 'کد ورود',
  },
  a11y: {
    pressed: 'در حال فشرده شدن',
    busy: 'در حال پردازش…',
    disabled: 'غیرفعال',
    focused: 'فوکوس شده',
    loading: 'در حال بارگذاری',
    bottomSheetCloseBackdrop: 'بستن صفحه پایین',
    bottomSheet: 'صفحه پایین',
    closeNotification: 'بستن اعلان',
  },
  chart: {
    source: 'منبع',
    lastUpdate: 'آخرین به‌روزرسانی',
  },
  registry: {
    notImplemented: 'این صفحه هنوز پیاده‌سازی نشده است.',
  },
  app: {
    fontError: 'بارگیری فونت با خطا مواجه شد.',
  },
  status: {
    idle: 'غیرفعال',
    pending: 'در انتظار…',
    processing: 'در حال پردازش…',
    succeeded: 'انجام شد',
    failed: 'ناموفق بود',
    retryable: 'تلاش دوباره امکان‌پذیر است',
    cancelled: 'لغو شد',
    partial: 'جزئی',
  },
  dialog: {
    confirm: 'تایید',
    cancel: 'لغو',
  },
  toast: {
    success: 'موفقیت آمیز بود',
    info: 'اطلاعات',
    warning: 'هشدار',
    error: 'خطا',
  },
  emptyState: {
    title: 'داده‌ای یافت نشد',
    body: 'همچنین داده‌ای برای نمایش وجود ندارد.',
    action: 'ثبت',
  },
  errorPanel: {
    title: 'خطا',
    message: 'متاسفانه خطایی رخ داد.',
    retry: 'تلاش دوباره',
  },
  insufficientData: {
    title: 'داده کافی نیست',
    body: 'برای نمایش این مقدار، داده کافی وجود ندارد.',
  },
  staleData: {
    sourceAge: 'منبع: {{source}} · سن: {{age}}',
  },
  metric: {
    notAvailable: '—',
  },
  errors: {
    title: 'خطا',
    generic: 'خطایی رخ داد. لطفاً دوباره تلاش کنید.',
    network: 'اتصال به اینترنت برقرار نیست. لطفاً دوباره تلاش کنید.',
    notFound: 'یافت نشد.',
    unauthorized: 'شما مجاز به دسترسی به این مورد نیستید.',
    forbidden: 'دسترسی به این مورد مجاز نیست.',
    invalidInput: 'ورودی نامعتبر است.',
    tryAgain: 'لطفاً دوباره تلاش کنید.',
    permissionDenied: 'دسترسی به این مورد مجاز نیست.',
  },
  tabs: {
    home: 'خانه',
    health: 'سلامت',
    assistant: 'بهار',
    family: 'خانواده',
    profile: 'پروفایل',
  },
  // A-00 — App Launch & Session Check
  a00: {
    title: 'تمپو',
    subtitle: 'اجرای اپ و انتخاب مسیر ورود',
    sessionChecking: 'بررسی نشست…',
    startSignup: 'شروع تجربه جدید',
    startLogin: 'ورود کاربر بازگشتی',
  },
  // A-01 — Welcome
  a01: {
    title: 'خوش‌آمدگویی',
    subtitle: 'ثبت‌نام و راه‌اندازی اولیه',
    valueProposition: 'تمپو همراه شما در مدیریت سلامت شخصی است.',
    qualityIntelligent: 'هوشمند',
    qualityPersonal: 'شخصی',
    qualityPrivate: 'خفی',
    beginOnboarding: 'شروع استفاده',
    startLogin: 'ورود به حساب',
    privacyTerms: 'حریم خصوصی و شرایط',
  },
  // A-02 — Language Selection
  a02: {
    title: 'انتخاب زبان',
    subtitle: 'ثبت‌نام و راه‌اندازی اولیه',
    explanation: 'زبان، منطقه زمانی و تقویم ترجیح‌های مجزایی هستند.',
    langFa: 'فارسی · راست‌به‌چپ · زبان پیش‌فرض انتخاب شده',
    langEn: 'English · Left-to-right',
    langEnHint: 'ترجمه کامل در نسخه بعدی فراهم می‌شود',
    englishDisabledV1: 'زبان انگلیسی در نسخه یک فعال نیست.',
  },
  // A-03 — Mobile Number Entry
  a03: {
    title: 'ورود یا ساخت حساب',
    subtitle: 'ورود کاربر بازگشتی',
    phoneLabel: 'شماره موبایل',
    phonePlaceholder: 'مثلاً ۰۹۱۲۱۲۳۴۵۶۷',
    privacyText:
      'کد تاییدی به این شماره ارسال می‌شود. تمپو فاش نمی‌کند که این شماره قبلاً ثبت شده باشد.',
    sendOtp: 'دریافت کد تایید',
    back: 'بازگشت',
    errorInvalid: 'شماره موبایل ناماعتبار است',
    errorServer: 'متاسفانه خطایی رخ داد. لطفاً دوباره تلاش کنید.',
  },
  // A-04 — OTP Verification
  a04: {
    title: 'تأیید شماره موبایل',
    subtitle: 'ثبت‌نام و راه‌اندازی اولیه',
    instruction: 'کد شش رقمی که به شماره {phone} ارسال شد را وارد کنید.',
    verifyOtp: 'تأیید و ادامه',
    resendOtp: 'ارسال مجدد کد',
    changeNumber: 'تغییر شماره موبایل',
    errorWrongCode: 'کد تایید نادرست است. لطفاً دوباره تلاش کنید.',
    attemptsMessage: 'تلاش‌های ناموفق زیاد. لطفاً بعداً دوباره تلاش کنید.',
    resendDisabledCountdown: 'امکان ارسال مجدد پس از {seconds} ثانیه',
    devTestOnlyHint: 'کد تایید آزمایشی (فقط در محیط توسعه)',
  },
} as const

export type Strings = typeof fa
