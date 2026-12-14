import { z } from 'zod'

import { toLatinDigits } from '@/i18n/digits'
import { fa } from '@/i18n/fa'

export const INPUT_SANITY = {
  heightCm: { min: 50, max: 250 },
  weightKg: { min: 10, max: 300 },
} as const

export type InputSanity = typeof INPUT_SANITY

const invalid = { message: fa.errors.invalidInput }

export function normalizeIranianMobile(input: string): string | null {
  const compact = toLatinDigits(input).replace(/[\s\-()]/g, '')
  let rest = compact
  if (compact.startsWith('+98')) rest = compact.slice(3)
  else if (compact.startsWith('0098')) rest = compact.slice(4)
  else if (compact.startsWith('98') && compact.length === 12) rest = compact.slice(2)
  else if (compact.startsWith('0')) rest = compact.slice(1)
  return /^9\d{9}$/.test(rest) ? `0${rest}` : null
}

/** Convert a normalized Iranian mobile (09XXXXXXXXX) to E.164 (+989XXXXXXXXX). */
export function toE164(local: string): string | null {
  const normalized = normalizeIranianMobile(local)
  if (normalized === null) return null
  return `+98${normalized.slice(1)}`
}

export function normalizeOtp(input: string): string | null {
  const digits = toLatinDigits(input).trim()
  return /^\d{6}$/.test(digits) ? digits : null
}

export function parseMeasurement(input: string): number | null {
  const text = toLatinDigits(input)
    .trim()
    .replace(/[,\u066B]/g, '.')
  if (!/^\d{1,3}(\.\d{1,2})?$/.test(text)) return null
  const value = Number(text)
  return Number.isFinite(value) ? value : null
}

export const iranianMobileSchema = z
  .string()
  .refine((value) => normalizeIranianMobile(value) !== null, invalid)

export const sixDigitOtpSchema = z.string().refine((value) => normalizeOtp(value) !== null, invalid)

const DISPLAY_NAME_RE = /^[A-Za-z0-9\u0600-\u06FF\u200C _-]+$/

export const displayNameSchema = z
  .string()
  .trim()
  .min(2, invalid)
  .max(50, invalid)
  .refine((value) => DISPLAY_NAME_RE.test(value), invalid)

export const heightCmSchema = z.string().refine((value) => {
  const n = parseMeasurement(value)
  return n !== null && n >= INPUT_SANITY.heightCm.min && n <= INPUT_SANITY.heightCm.max
}, invalid)

export const weightKgSchema = z.string().refine((value) => {
  const n = parseMeasurement(value)
  return n !== null && n >= INPUT_SANITY.weightKg.min && n <= INPUT_SANITY.weightKg.max
}, invalid)

export function optionalText(schema: z.ZodType<string>) {
  return z.union([z.literal(''), schema])
}
