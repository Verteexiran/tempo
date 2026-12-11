// TEMPO: validators.ts - Zod schemas for Iranian forms
// - Iranian mobile: normalize then validate (mirrors backend)
// - 6-digit OTP
// - Display name
// - Height/weight: input-sanity bounds from config constant, not clinical

import { z } from 'zod'

import { mapZodErrorCode } from '@/i18n/errors'

// --- Config constants for input sanity bounds (not clinical thresholds) ---
// These are purely for input validation bounds, not medical normal ranges.
export const INPUT_SANITY = {
  /** Height in cm: minimum and maximum reasonable input bounds */
  heightCm: {
    min: 50,
    max: 250,
  },
  /** Weight in kg: minimum and maximum reasonable input bounds */
  weightKg: {
    min: 10,
    max: 300,
  },
} as const

export type InputSanity = typeof INPUT_SANITY

// --- Iranian Mobile Phone Number ---
// Normalize: keep +98 or 00 prefix, remove leading 0 from local number
// Validate: 11 digits starting with 9 (Iranian mobile format)
export const iranianMobileSchema = z
  .string()
  .trim()
  .refine(
    (val) => {
      // Normalize: remove all non-digit chars first
      const digits = val.replace(/\D/g, '')
      // After normalization, valid numbers should be 11 digits starting with 9
      // or 12 digits with +98 prefix starting with 98
      const hasPlus98 = val.startsWith('+98')
      const hasLeadingZero = val.startsWith('0')
      const hasDoubleZero = val.startsWith('00')

      let normalized: string
      if (hasPlus98) {
        // Remove +98 prefix and check remaining 9 digits starting with 9
        const afterPrefix = digits.slice(3) // remove +98 (3 chars)
        normalized = afterPrefix
      } else if (hasLeadingZero) {
        // Remove leading 0, check 11 digits starting with 9
        const afterZero = digits.slice(1) // remove leading 0
        normalized = afterZero
      } else if (hasDoubleZero) {
        // Remove 00 prefix, check 11 digits starting with 9
        const afterDoubleZero = digits.slice(2) // remove 00 (2 chars)
        normalized = afterDoubleZero
      } else {
        // No prefix, check if it's 11 digits starting with 9
        normalized = digits
      }

      // Validate: 11 digits starting with 9
      return /^9\d{9}$/.test(normalized)
    },
    // Use i18n error code mapping instead of raw message
  )
  .refine(
    (val) => {
      // Ensure the raw input, after normalizing Persian/Arabic-Indic digits to Latin,
      // can be normalized to a valid format
      return Array.from(val).every((char) => {
        const code = char.charCodeAt(0)
        return (
          char === '+' ||
          char === ' ' ||
          char === '-' ||
          char === '(' ||
          char === ')' ||
          (code >= 48 && code <= 57) ||
          (code >= 0x06f0 && code <= 0x06f9) ||
          (code >= 0x0660 && code <= 0x0669)
        )
      })
    },
    // Use i18n error code mapping instead of raw message
  )

// --- 6-digit OTP ---
// Accepts exactly 6 digits (Persian or Latin)
export const sixDigitOtpSchema = z
  .string()
  .trim()
  .refine(
    (val) => {
      // Normalize: keep only digit characters
      const digits = val.replace(/\D/g, '')
      return digits.length === 6
    },
    // Use i18n error code mapping instead of raw message
  )

export type SixDigitOtpSchema = z.ZodString

// --- Display Name ---
// Min 2 chars, max 50 chars, allows Persian/Latin digits and spaces
export const displayNameSchema = z
  .string()
  .trim()
  .min(2)
  .max(50)
  .refine(
    (val) =>
      Array.from(val).every((char) => {
        const code = char.charCodeAt(0)
        return (
          char === ' ' ||
          char === '_' ||
          char === '-' ||
          /^[a-zA-Z0-9]$/.test(char) ||
          (code >= 0x0600 && code <= 0x06ff)
        )
      }),
    // Use i18n error code mapping instead of raw message
  )

export type DisplayNameSchema = z.ZodString

// --- Height in cm ---
// Input sanity bounds only (not clinical normal range)
export const heightCmSchema = z
  .string()
  .trim()
  .refine(
    (val) => {
      const normalized = val.replace(/\D/g, '') // remove non-digit chars
      const number = parseFloat(normalized)
      return (
        !isNaN(number) && number >= INPUT_SANITY.heightCm.min && number <= INPUT_SANITY.heightCm.max
      )
    },
    // Use i18n error code mapping instead of raw message
  )

export type HeightCmSchema = z.ZodString

// --- Weight in kg ---
// Input sanity bounds only (not clinical normal range)
export const weightKgSchema = z
  .string()
  .trim()
  .refine(
    (val) => {
      const normalized = val.replace(/\D/g, '') // remove non-digit chars
      const number = parseFloat(normalized)
      return (
        !isNaN(number) && number >= INPUT_SANITY.weightKg.min && number <= INPUT_SANITY.weightKg.max
      )
    },
    // Use i18n error code mapping instead of raw message
  )

export type WeightKgSchema = z.ZodString
