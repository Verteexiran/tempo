import { toLatinDigits, toPersianDigits, normalizeNumericInput } from '@/i18n/digits'

test('toPersianDigits converts Latin digits to Persian digits', () => {
  expect(toPersianDigits('123')).toBe('۱۲۳')
  expect(toPersianDigits('0')).toBe('۰')
  expect(toPersianDigits('9')).toBe('۹')
  expect(toPersianDigits('12-03/45')).toBe('۱۲-۰۳/۴۵')
})

test('toLatinDigits converts Persian digits to Latin digits', () => {
  expect(toLatinDigits('۱۲۳')).toBe('123')
  expect(toLatinDigits('۰')).toBe('0')
  expect(toLatinDigits('۹')).toBe('9')
  expect(toLatinDigits('۱۲-۰۳/۴۵')).toBe('12-03/45')
})

test('toLatinDigits accepts Arabic-Indic digits as well', () => {
  expect(toLatinDigits('٠١٢')).toBe('012')
  expect(toLatinDigits('٠')).toBe('0')
  expect(toLatinDigits('٩')).toBe('9')
})

test('toPersianDigits / toLatinDigits roundtrip (Latin -> Persian -> Latin)', () => {
  const mixed = 'a1b2c34'
  expect(toLatinDigits(toPersianDigits(mixed))).toBe(mixed)
})

test('toLatinDigits / toPersianDigits roundtrip (Persian -> Latin -> Persian)', () => {
  const mixed = toPersianDigits('a1b2c34')
  expect(toPersianDigits(toLatinDigits(mixed))).toBe(mixed)
})

test('toLatinDigits converts pre-existing Persian and Arabic-Indic digits', () => {
  expect(toLatinDigits('a۱b۲c٣')).toBe('a1b2c3')
  expect(toLatinDigits('a٠b١c٢')).toBe('a0b1c2')
})

test('normalizeNumericInput converts Persian decimal and thousands separators', () => {
  expect(normalizeNumericInput('۱٫۵')).toBe('1.5')
  expect(normalizeNumericInput('۱,۲۳۴')).toBe('1,234')
  expect(normalizeNumericInput('۱٬۲۳۴٫۵۶')).toBe('1,234.56')
})

test('normalizeNumericInput accepts Arabic-Indic digits and mixed input', () => {
  expect(normalizeNumericInput('١٫٥')).toBe('1.5')
  expect(normalizeNumericInput('۱۲۳abc۴۵۶')).toBe('123abc456')
  expect(normalizeNumericInput('١,۲۳۴٫۵۶')).toBe('1,234.56')
})

test('normalizeNumericInput leaves Latin digits and other chars untouched', () => {
  expect(normalizeNumericInput('1,234.56')).toBe('1,234.56')
  expect(normalizeNumericInput('abc')).toBe('abc')
  expect(normalizeNumericInput('')).toBe('')
})
