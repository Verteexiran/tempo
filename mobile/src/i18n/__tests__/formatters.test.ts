import {
  formatDate,
  formatTime,
  formatDateTime,
  formatRelative,
  formatNumber,
  formatMeasurement,
  getZonedDateParts,
  toJalaali,
  toGregorian,
  isLeapJalaaliYear,
  jalaaliMonthLength,
  DEFAULT_CALENDAR,
  DEFAULT_TIME_ZONE,
} from '@/i18n/formatters'

describe('DEFAULT_CALENDAR / DEFAULT_TIME_ZONE', () => {
  test('defaults are Jalali and Asia/Tehran', () => {
    expect(DEFAULT_CALENDAR).toBe('jalali')
    expect(DEFAULT_TIME_ZONE).toBe('Asia/Tehran')
  })
})

describe('Jalali conversion (Borkowski algorithm)', () => {
  test('Nowruz anchors: 1403, 1404, 1405 begin on Gregorian March 20/21', () => {
    expect(toJalaali(2024, 3, 20)).toEqual({ jy: 1403, jm: 1, jd: 1 })
    expect(toJalaali(2025, 3, 21)).toEqual({ jy: 1404, jm: 1, jd: 1 })
    expect(toJalaali(2026, 3, 21)).toEqual({ jy: 1405, jm: 1, jd: 1 })
  })

  test('leap year 1403: Esfand has 30 days; 1403/12/30 -> 2025-03-20', () => {
    expect(isLeapJalaaliYear(1403)).toBe(true)
    expect(jalaaliMonthLength(1403, 12)).toBe(30)
    expect(toJalaali(2025, 3, 20)).toEqual({ jy: 1403, jm: 12, jd: 30 })
    expect(toGregorian(1403, 12, 30)).toEqual({ gy: 2025, gm: 3, gd: 20 })
  })

  test('common year 1404: Esfand has 29 days; 1404/12/29 -> 2026-03-20', () => {
    expect(isLeapJalaaliYear(1404)).toBe(false)
    expect(jalaaliMonthLength(1404, 12)).toBe(29)
    expect(toJalaali(2026, 3, 20)).toEqual({ jy: 1404, jm: 12, jd: 29 })
    expect(toGregorian(1404, 12, 29)).toEqual({ gy: 2026, gm: 3, gd: 20 })
  })

  test('toJalaali / toGregorian roundtrip across a range of dates', () => {
    const cases: [number, number, number][] = [
      [2024, 1, 1],
      [2024, 3, 20],
      [2024, 7, 4],
      [2025, 12, 31],
      [2026, 3, 19],
      [2026, 3, 20],
      [2026, 6, 21],
      [2026, 9, 23],
    ]
    for (const [gy, gm, gd] of cases) {
      const j = toJalaali(gy, gm, gd)
      expect(toGregorian(j.jy, j.jm, j.jd)).toEqual({ gy, gm, gd })
    }
  })

  test('toGregorian / toJalaali roundtrip across a range of Jalaali dates', () => {
    const cases: [number, number, number][] = [
      [1403, 1, 1],
      [1403, 12, 30],
      [1404, 1, 1],
      [1404, 12, 29],
      [1405, 1, 1],
      [1405, 6, 15],
    ]
    for (const [jy, jm, jd] of cases) {
      const g = toGregorian(jy, jm, jd)
      expect(toJalaali(g.gy, g.gm, g.gd)).toEqual({ jy, jm, jd })
    }
  })
})

describe('getZonedDateParts', () => {
  test('reads wall-clock in Asia/Tehran (UTC+3:30, no DST)', () => {
    // 2026-03-19 20:30 UTC == 2026-03-20 00:00 Tehran
    const d = new Date(Date.UTC(2026, 2, 19, 20, 30, 0))
    const parts = getZonedDateParts(d, 'Asia/Tehran')
    expect(parts).toEqual({ year: 2026, month: 3, day: 20, hour: 0, minute: 0, second: 0 })
  })

  test('same instant differs by time zone; raw timestamp unchanged', () => {
    const d = new Date(Date.UTC(2026, 2, 19, 20, 30, 0))
    const tehran = getZonedDateParts(d, 'Asia/Tehran') // +3:30 -> 2026-03-20 00:00
    const istanbul = getZonedDateParts(d, 'Europe/Istanbul') // +3:00 -> 2026-03-19 23:30
    const utc = getZonedDateParts(d, 'UTC') // 2026-03-19 20:30
    expect(tehran.day).toBe(20)
    expect(istanbul.day).toBe(19)
    expect(utc.day).toBe(19)
  })
})

// 2026-03-20 20:30 UTC == 2026-03-21 00:00 Tehran == 1405/01/01 (Nowruz 1405)
const NOWRUZ_1405_TEHRAN = new Date(Date.UTC(2026, 2, 20, 20, 30, 0))
describe('formatDate', () => {
  test('Jalali default shows Nowruz 1405 for midnight-in-Tehran boundary', () => {
    expect(formatDate(NOWRUZ_1405_TEHRAN)).toBe('۱۴۰۵/۰۱/۰۱')
  })

  test('calendar option switches to Gregorian', () => {
    expect(formatDate(NOWRUZ_1405_TEHRAN, { calendar: 'gregorian' })).toBe('۲۰۲۶/۰۳/۲۱')
  })

  test('timeZone option changes display only', () => {
    // 2026-03-20 20:30 UTC:
    //  - Tehran (+3:30) -> 2026-03-21 00:00 -> 1405/01/01
    //  - UTC            -> 2026-03-20        -> 1404/12/29
    //  - Istanbul (+3)  -> 2026-03-20 23:30 -> 1404/12/29
    expect(formatDate(NOWRUZ_1405_TEHRAN, { timeZone: 'Asia/Tehran' })).toBe('۱۴۰۵/۰۱/۰۱')
    expect(formatDate(NOWRUZ_1405_TEHRAN, { timeZone: 'UTC' })).toBe('۱۴۰۴/۱۲/۲۹')
    expect(formatDate(NOWRUZ_1405_TEHRAN, { timeZone: 'Europe/Istanbul' })).toBe('۱۴۰۴/۱۲/۲۹')
  })
})

describe('formatTime', () => {
  test('shows Tehran wall-clock time with Persian digits', () => {
    expect(formatTime(NOWRUZ_1405_TEHRAN)).toBe('۰۰:۰۰')
  })
})

describe('formatDateTime', () => {
  test('combines Jalali date and Tehran time', () => {
    expect(formatDateTime(NOWRUZ_1405_TEHRAN)).toBe('۱۴۰۵/۰۱/۰۱ ۰۰:۰۰')
  })
})

describe('formatRelative', () => {
  test('now is "امروز"', () => {
    expect(formatRelative(new Date())).toBe('امروز')
  })

  test('far future uses "N روز بعد" with Persian digits', () => {
    const future = new Date(Date.now() + 40 * 86400000)
    expect(formatRelative(future)).toMatch(/^[۰-۹]+ روز بعد$/)
  })

  test('far past uses "N روز قبل" with Persian digits', () => {
    const past = new Date(Date.now() - 40 * 86400000)
    expect(formatRelative(past)).toMatch(/^[۰-۹]+ روز قبل$/)
  })
})

describe('formatNumber', () => {
  test('formats with Persian digits', () => {
    expect(formatNumber(42)).toBe('۴۲')
    expect(formatNumber(0)).toBe('۰')
  })
})

describe('formatMeasurement', () => {
  test('keeps Latin digits for measurements', () => {
    expect(formatMeasurement(98, '٪')).toBe('98 ٪')
    expect(formatMeasurement('۱۲۳', 'bpm')).toBe('123 bpm')
    expect(formatMeasurement(36.6, '°C')).toBe('36.6 °C')
  })
})
