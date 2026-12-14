// TEMPO date/time/number formatters.
// - Jalali (Persian) is the default calendar; Asia/Tehran is the default time
//   zone. Both are user preferences independent of language (see P-07 and
//   domain/preferences).
// - Jalali conversion uses the Borkowski algorithm (same proven algorithm as
//   jalaali-js; exact for Gregorian years ~1800–2256 / Jalaali ~1179–1634,
//   which agrees with the ECMAScript Intl persian calendar in that range).
// - Wall-clock values in an arbitrary time zone come from Intl.DateTimeFormat
//   `timeZone` (core ECMA-402, supported by Hermes/JSC/Node). Raw timestamps
//   are never mutated; only display formatting changes.
import { toLatinDigits, toPersianDigits } from './digits'

export type CalendarSystem = 'jalali' | 'gregorian'

export const DEFAULT_CALENDAR: CalendarSystem = 'jalali'
export const DEFAULT_TIME_ZONE = 'Asia/Tehran'

// ---------------------------------------------------------------------------
// Jalali (Persian) calendar — Borkowski algorithm (Kazimierz M. Borkowski,
// "The Persian calendar for 3000 years", 1996).
// ---------------------------------------------------------------------------

// Jalaali years that begin a new 33-year leap cycle.
const BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394,
  2456, 3178,
] as const

const MIN_JALAALI_YEAR = BREAKS[0]! // BREAKS is a non-empty literal tuple.
const MAX_JALAALI_YEAR = BREAKS[BREAKS.length - 1]! - 1 // BREAKS is non-empty.

function div(a: number, b: number): number {
  return ~~(a / b)
}

function mod(a: number, b: number): number {
  return a - ~~(a / b) * b
}

// Core of the Borkowski algorithm: Gregorian year & March day of Farvardin 1
// for a Jalaali year, plus cycle bookkeeping.
interface JalCalCore {
  gy: number
  march: number
  jump: number
  n: number
}

function jalCalCore(jy: number): JalCalCore {
  if (!Number.isFinite(jy) || jy < MIN_JALAALI_YEAR || jy > MAX_JALAALI_YEAR) {
    throw new RangeError(
      `Invalid Jalaali year ${jy}: must be between ${MIN_JALAALI_YEAR} and ${MAX_JALAALI_YEAR}`,
    )
  }

  const gy = jy + 621
  let leapJ = -14
  let jp: number = BREAKS[0]
  let jm = 0
  let jump = 0

  for (let i = 1; i < BREAKS.length; i += 1) {
    jm = BREAKS[i] as number
    jump = jm - jp
    if (jy < jm) break
    leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4)
    jp = jm
  }
  const n = jy - jp

  leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4)
  if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1

  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150
  const march = 20 + leapJ - leapG

  return { gy, march, jump, n }
}

function leapFromCycle(jump: number, n: number): number {
  let adjusted = n
  if (jump - n < 6) {
    adjusted = n - jump + div(jump + 4, 33) * 33
  }
  let leap = mod(mod(adjusted + 1, 33) - 1, 4)
  if (leap === -1) leap = 4
  return leap
}

export function isLeapJalaaliYear(jy: number): boolean {
  if (!Number.isFinite(jy) || jy < MIN_JALAALI_YEAR || jy > MAX_JALAALI_YEAR) {
    throw new RangeError(
      `Invalid Jalaali year ${jy}: must be between ${MIN_JALAALI_YEAR} and ${MAX_JALAALI_YEAR}`,
    )
  }

  let jp: number = BREAKS[0]
  let jm = 0
  let jump = 0
  for (let i = 1; i < BREAKS.length; i += 1) {
    jm = BREAKS[i] as number
    jump = jm - jp
    if (jy < jm) break
    jp = jm
  }
  return leapFromCycle(jump, jy - jp) === 0
}

export function jalaaliMonthLength(jy: number, jm: number): number {
  if (jm < 1 || jm > 12) throw new RangeError(`Invalid Jalaali month ${jm}`)
  if (jm <= 6) return 31
  if (jm <= 11) return 30
  // Esfand
  return isLeapJalaaliYear(jy) ? 30 : 29
}

// Jalaali year → Gregorian (year, month=3, day=march) of Farvardin 1.
function farvardin1Gregorian(jy: number): { gy: number; march: number } {
  const { gy, march } = jalCalCore(jy)
  return { gy, march }
}

// Gregorian date → Julian Day Number (noon). Exact integer arithmetic.
function g2d(gy: number, gm: number, gd: number): number {
  const a = div(14 - gm, 12)
  const y = gy + 4800 - a
  const m = gm + 12 * a - 3
  return gd + div(153 * m + 2, 5) + 365 * y + div(y, 4) - div(y, 100) + div(y, 400) - 32045
}

// Julian Day Number → Gregorian date. Exact inverse of g2d for date values.
function d2g(jd: number): { gy: number; gm: number; gd: number } {
  const j = jd + 32044
  const g = div(j, 146097)
  const dg = j - g * 146097
  const c = div((div(dg, 36524) + 1) * 3, 4)
  const dc = dg - c * 36524
  const b = div(dc, 1461)
  const db = dc - b * 1461
  const a = div((div(db, 365) + 1) * 3, 4)
  const da = db - a * 365
  const y = g * 400 + c * 100 + b * 4 + a
  const m = div(5 * da + 308, 153) - 2
  const d = da - div(153 * m + 2, 5) + 1
  const Y = y - 4800 + div(m + 2, 12)
  const M = ((m + 2) % 12) + 1
  return { gy: Y, gm: M, gd: d }
}

// Jalaali date → Julian Day Number.
function j2d(jy: number, jm: number, jd: number): number {
  const { gy, march } = farvardin1Gregorian(jy)
  const farvardin1Jdn = g2d(gy, 3, march)
  let before = 0
  for (let m = 1; m < jm; m += 1) {
    before += jalaaliMonthLength(jy, m)
  }
  return farvardin1Jdn + before + (jd - 1)
}

// Gregorian date → Jalaali date.
export function toJalaali(
  gy: number,
  gm: number,
  gd: number,
): { jy: number; jm: number; jd: number } {
  let jy = gy - 621
  if (jy < MIN_JALAALI_YEAR) jy = MIN_JALAALI_YEAR
  if (jy > MAX_JALAALI_YEAR) jy = MAX_JALAALI_YEAR

  const targetJdn = g2d(gy, gm, gd)

  let f1 = j2d(jy, 1, 1)
  while (f1 > targetJdn) {
    jy -= 1
    f1 = j2d(jy, 1, 1)
  }
  let f1next = j2d(jy + 1, 1, 1)
  while (f1next <= targetJdn) {
    jy += 1
    f1 = f1next
    f1next = j2d(jy + 1, 1, 1)
  }

  const dayOfYear = targetJdn - f1 // 0-based
  const leap = isLeapJalaaliYear(jy)
  let cum = 0
  let jm = 1
  for (let m = 1; m <= 12; m += 1) {
    const length = m === 12 && leap ? 30 : jalaaliMonthLength(jy, m)
    if (dayOfYear < cum + length) {
      jm = m
      break
    }
    cum += length
  }
  const jd = dayOfYear - cum + 1
  return { jy, jm, jd }
}

// Jalaali date → Gregorian date.
export function toGregorian(
  jy: number,
  jm: number,
  jd: number,
): { gy: number; gm: number; gd: number } {
  const { gy, march } = farvardin1Gregorian(jy)
  const farvardin1Jdn = g2d(gy, 3, march)
  let before = 0
  for (let m = 1; m < jm; m += 1) {
    before += jalaaliMonthLength(jy, m)
  }
  const jdn = farvardin1Jdn + before + (jd - 1)
  return d2g(jdn)
}

// ---------------------------------------------------------------------------
// Time zone helpers (wall-clock only; raw timestamps never mutated)
// ---------------------------------------------------------------------------

export function getZonedDateParts(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date)

  const get = (type: string): number => {
    const part = parts.find((p) => p.type === type)
    return part === undefined ? NaN : Number(part.value)
  }

  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour: get('hour'),
    minute: get('minute'),
    second: get('second'),
  }
}

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

// ---------------------------------------------------------------------------
// Public formatters
// ---------------------------------------------------------------------------

export interface FormatDateOptions {
  calendar?: CalendarSystem
  timeZone?: string
}

export function formatDate(
  date: Date,
  { calendar = DEFAULT_CALENDAR, timeZone = DEFAULT_TIME_ZONE }: FormatDateOptions = {},
): string {
  const { year, month, day } = getZonedDateParts(date, timeZone)

  if (calendar === 'gregorian') {
    return `${toPersianDigits(pad2(year))}/${toPersianDigits(
      pad2(month),
    )}/${toPersianDigits(pad2(day))}`
  }

  const { jy, jm, jd } = toJalaali(year, month, day)
  return `${toPersianDigits(pad2(jy))}/${toPersianDigits(pad2(jm))}/${toPersianDigits(pad2(jd))}`
}

export interface FormatTimeOptions {
  timeZone?: string
}

export function formatTime(
  date: Date,
  { timeZone = DEFAULT_TIME_ZONE }: FormatTimeOptions = {},
): string {
  const { hour, minute } = getZonedDateParts(date, timeZone)
  return `${toPersianDigits(pad2(hour))}:${toPersianDigits(pad2(minute))}`
}

export interface FormatDateTimeOptions {
  calendar?: CalendarSystem
  timeZone?: string
}

export function formatDateTime(
  date: Date,
  { calendar = DEFAULT_CALENDAR, timeZone = DEFAULT_TIME_ZONE }: FormatDateTimeOptions = {},
): string {
  return `${formatDate(date, { calendar, timeZone })} ${formatTime(date, { timeZone })}`
}

export interface FormatRelativeOptions {
  timeZone?: string
}

export function formatRelative(
  date: Date,
  { timeZone = DEFAULT_TIME_ZONE }: FormatRelativeOptions = {},
): string {
  const { year: tY, month: tM, day: tD } = getZonedDateParts(date, timeZone)
  const now = new Date()
  const { year: nY, month: nM, day: nD } = getZonedDateParts(now, timeZone)

  const diffDays = g2d(tY, tM, tD) - g2d(nY, nM, nD)

  if (diffDays === 0) return 'امروز'
  if (diffDays === 1) return 'فردا'
  if (diffDays === 2) return 'پس‌فردا'
  if (diffDays === -1) return 'دیروز'
  if (diffDays === -2) return 'پریروز'
  if (diffDays > 0) return `${toPersianDigits(String(diffDays))} روز بعد`
  return `${toPersianDigits(String(-diffDays))} روز قبل`
}

export interface FormatNumberOptions {
  // Reserved for future grouping/decimal options; kept for API stability.
  readonly [key: string]: unknown
}

export function formatNumber(value: number, _options?: FormatNumberOptions): string {
  return toPersianDigits(String(value))
}

export interface FormatMeasurementOptions {
  // Reserved for future options; kept for API stability.
  readonly [key: string]: unknown
}

/**
 * Format a measurement with Latin digits (measurements, phone numbers and OTPs
 * keep Latin digits per the spec; P-07 is silent on measurement digits so this
 * is the documented default — see docs/OPEN_QUESTIONS.md).
 */
export function formatMeasurement(
  value: number | string,
  unit: string,
  _options?: FormatMeasurementOptions,
): string {
  const valueStr = typeof value === 'number' ? String(value) : value
  return `${toLatinDigits(valueStr)} ${unit}`
}

export function maskIranianMobile(phone: string): string {
  const digits = toLatinDigits(phone).replace(/\D/g, '')
  const nationalNumber = digits.startsWith('98') ? digits.slice(2) : digits
  const mobile = nationalNumber.startsWith('0') ? nationalNumber.slice(1) : nationalNumber
  if (!/^9\d{9}$/.test(mobile)) return phone
  return `+98${mobile.slice(0, 3)}***${mobile.slice(-4)}`
}
