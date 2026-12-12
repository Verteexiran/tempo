import {
  displayNameSchema,
  heightCmSchema,
  iranianMobileSchema,
  normalizeIranianMobile,
  normalizeOtp,
  optionalText,
  parseMeasurement,
  sixDigitOtpSchema,
  weightKgSchema,
} from '../validators'

describe('normalizeIranianMobile', () => {
  test.each([
    ['09121234567', '09121234567'],
    ['9121234567', '09121234567'],
    ['+989121234567', '09121234567'],
    ['00989121234567', '09121234567'],
    ['989121234567', '09121234567'],
    ['۰۹۱۲۱۲۳۴۵۶۷', '09121234567'],
    ['٠٩١٢١٢٣٤٥٦٧', '09121234567'],
    ['0912 123 4567', '09121234567'],
    ['0912-123-4567', '09121234567'],
  ])('accepts %s', (input, expected) => {
    expect(normalizeIranianMobile(input)).toBe(expected)
  })
  test.each(['', '0912123456', '091212345678', '08121234567', '+98912123456', 'abc'])(
    'rejects %s',
    (input) => {
      expect(normalizeIranianMobile(input)).toBeNull()
    },
  )
  test('schema agrees', () => {
    expect(iranianMobileSchema.safeParse('۰۹۱۲۱۲۳۴۵۶۷').success).toBe(true)
  })
})

describe('OTP', () => {
  test('normalizes exactly six digits', () => {
    expect(normalizeOtp('123456')).toBe('123456')
    expect(normalizeOtp('۱۲۳۴۵۶')).toBe('123456')
    expect(normalizeOtp('12345')).toBeNull()
    expect(normalizeOtp('1234567')).toBeNull()
    expect(sixDigitOtpSchema.safeParse('۱۲۳۴۵۶').success).toBe(true)
  })
})

describe('display name', () => {
  test('accepts Persian and Latin names and rejects invalid names', () => {
    expect(displayNameSchema.safeParse('علی رضایی').success).toBe(true)
    expect(displayNameSchema.safeParse('Ali').success).toBe(true)
    expect(displayNameSchema.safeParse(' A ').success).toBe(false)
    expect(displayNameSchema.safeParse('Ali<script>').success).toBe(false)
  })
})

describe('measurements', () => {
  test('parses Persian and decimal marks', () => {
    expect(parseMeasurement('۱۸۰')).toBe(180)
    expect(parseMeasurement('72.5')).toBe(72.5)
    expect(parseMeasurement('72,5')).toBe(72.5)
    expect(parseMeasurement('۷۲٫۵')).toBe(72.5)
    expect(parseMeasurement('1.234')).toBeNull()
  })
  test('height and weight enforce sanity bounds', () => {
    expect(heightCmSchema.safeParse('180').success).toBe(true)
    expect(heightCmSchema.safeParse('49').success).toBe(false)
    expect(weightKgSchema.safeParse('80').success).toBe(true)
    expect(weightKgSchema.safeParse('301').success).toBe(false)
  })
  test('optionalText allows empty', () => {
    const schema = optionalText(heightCmSchema)
    expect(schema.safeParse('').success).toBe(true)
  })
})
