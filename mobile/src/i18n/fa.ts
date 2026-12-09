// TEMPO Persian strings. All user-visible text lives here; components must not
// contain string literals.

export const fa = {
  appName: 'تمپو',
  errorTitle: 'خطا در بارگذاری',
  errorMessage: 'امکان بارگذاری فونت Vazirmatn وجود ندارد. لطفاً برنامه را باز کنید.',
  errorRetry: 'تلاش مجدد',
} as const

export type Strings = typeof fa
