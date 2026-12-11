// TEMPO: i18n/errors.ts
// Maps ApiError.code (and zod issue codes) to Persian user messages.
// Unknown codes -> a safe generic message (never raw server text).

import { fa } from './fa'

/** Map ApiError.code to Persian user message */
export function mapApiError(code: string): string {
  const errorMessages: Record<string, string> = {
    // Validation errors
    VALIDATION_ERROR: fa.errors.invalidInput,
    REQUIRED: fa.errors.invalidInput,
    MIN_LENGTH: fa.errors.invalidInput,
    MAX_LENGTH: fa.errors.invalidInput,
    INVALID_FORMAT: fa.errors.invalidInput,
    NUMERIC_ONLY: fa.errors.invalidInput,
    PERSIAN_DIGIT_REQUIRED: fa.errors.invalidInput,
    OTP_INVALID: fa.errors.invalidInput,
    OTP_LENGTH: fa.errors.invalidInput,

    // Auth errors
    USER_NOT_FOUND: fa.errors.unauthorized,
    INVALID_CREDENTIALS: fa.errors.invalidInput,
    OTP_EXPIRED: fa.errors.tryAgain,
    OTP_SENT: fa.common.success,

    // Permission errors
    PERMISSION_DENIED: fa.errors.permissionDenied,
    FORBIDDEN: fa.errors.forbidden,

    // Network errors
    NETWORK_TIMEOUT: fa.errors.network,
    NETWORK_OFFLINE: fa.errors.network,

    // General
    UNKNOWN: fa.errors.generic,
  }

  return errorMessages[code] || fa.errors.generic
}

/** Map Zod issue code to Persian user message */
export function mapZodErrorCode(code: string): string {
  const zodMessages: Record<string, string> = {
    required: fa.errors.invalidInput,
    min: fa.errors.invalidInput,
    max: fa.errors.invalidInput,
    email: fa.errors.invalidInput,
    numeric: fa.errors.invalidInput,
    regex: fa.errors.invalidInput,
    datetime: fa.errors.invalidInput,
    transform: fa.errors.invalidInput,
  }

  return zodMessages[code] || fa.errors.invalidInput
}

/** Get the appropriate error message for a validation error */
export function getErrorMessage(code?: string, zodCode?: string): string {
  if (zodCode) {
    return mapZodErrorCode(zodCode)
  }
  if (code) {
    return mapApiError(code)
  }
  return fa.errors.generic
}
