// Persian / Arabic-Indic digit handling.
// Persian digits: U+06F0–U+06F9. Arabic-Indic digits: U+0660–U+0669.
// Both are accepted on input; output is exclusively Persian digits for general
// display and Latin digits for measurements, phone numbers and OTPs.

const PERSIAN_ZERO = '۰'.charCodeAt(0) // U+06F0
const ARABIC_ZERO = '٠'.charCodeAt(0) // U+0660
const LATIN_ZERO = '0'.charCodeAt(0)

/** Map a single char to its Latin digit, or return undefined. */
function charToLatinDigit(char: string): number | undefined {
  const code = char.charCodeAt(0)
  if (code >= LATIN_ZERO && code <= LATIN_ZERO + 9) return code - LATIN_ZERO
  if (code >= PERSIAN_ZERO && code <= PERSIAN_ZERO + 9) return code - PERSIAN_ZERO
  if (code >= ARABIC_ZERO && code <= ARABIC_ZERO + 9) return code - ARABIC_ZERO
  return undefined
}

/** Convert Latin digits 0–9 to Persian digits ۰–۹. */
export function toPersianDigits(input: string): string {
  return input.replace(/[0-9]/g, (char) =>
    String.fromCharCode(PERSIAN_ZERO + (char.charCodeAt(0) - LATIN_ZERO)),
  )
}

/** Convert Persian and Arabic-Indic digits to Latin digits 0–9. */
export function toLatinDigits(input: string): string {
  return input.replace(/[0-9۰-۹٠-٩]/g, (char) => {
    const digit = charToLatinDigit(char)
    return digit === undefined ? char : String(digit)
  })
}

/**
 * Normalize a numeric input string: convert Persian/Arabic-Indic digits to
 * Latin, accept both decimal separators (U+066B Arabic decimal) and both
 * thousands separators (U+060C Arabic comma, U+066C Arabic thousands
 * separator), returning a string suitable for `parseFloat`/API.
 */
export function normalizeNumericInput(input: string): string {
  return input
    .replace(/[٫]/g, '.')
    .replace(/[،٬]/g, ',')
    .replace(/[۰-۹٠-٩]/g, (char) => {
      const digit = charToLatinDigit(char)
      return digit === undefined ? char : String(digit)
    })
}
