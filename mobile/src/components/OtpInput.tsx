import * as React from 'react'
import { StyleSheet, Text, TextInput, View } from 'react-native'

import { interactionStyles } from './_interaction'

import { theme, radii, sizes, colors } from '@/theme/tokens'
import { t } from '@/i18n'
import { toLatinDigits } from '@/i18n/digits'

const CELL_COUNT = 6

interface OtpInputProps {
  value: string
  onChange: (code: string) => void
  onComplete?: (code: string) => void
  disabled?: boolean
  error?: string
  testID?: string
  accessibilityLabel?: string
  /** Optional explicit test IDs for the six cells (e.g. otpDigit1..otpDigit6). */
  cellTestIds?: ReadonlyArray<string>
}

export function OtpInput({
  value,
  onChange,
  onComplete,
  disabled = false,
  error,
  testID,
  cellTestIds,
}: OtpInputProps) {
  const inputRefs = React.useRef<Array<React.ElementRef<typeof TextInput> | null>>(
    Array.from({ length: CELL_COUNT }, () => null),
  )
  const [focusIndex, setFocusIndex] = React.useState(0)
  const [announce, setAnnounce] = React.useState('')

  React.useEffect(() => {
    if (error) {
      setAnnounce(error)
    }
  }, [error])

  const code = value.padEnd(CELL_COUNT, '').slice(0, CELL_COUNT)

  const focusCell = (index: number) => {
    setFocusIndex(index)
    inputRefs.current[index]?.focus()
  }

  const handleChangeText = (index: number) => (text: string) => {
    const normalized = toLatinDigits(text)
    const pastedDigits = normalized.replace(/[^0-9]/g, '')
    if (pastedDigits.length > 1) {
      const next = code.split('')
      pastedDigits
        .slice(0, CELL_COUNT)
        .split('')
        .forEach((digit, pastedIndex) => {
          next[pastedIndex] = digit
        })
      const nextStr = next.join('').replace(/[^0-9]/g, '')
      onChange(nextStr.padEnd(CELL_COUNT, '').slice(0, CELL_COUNT))
      if (nextStr.length >= CELL_COUNT) {
        onComplete?.(nextStr.slice(0, CELL_COUNT))
        focusCell(CELL_COUNT - 1)
      } else {
        focusCell(Math.min(index + pastedDigits.length, CELL_COUNT - 1))
      }
      return
    }
    const digit = normalized.replace(/[^0-9]/g, '').slice(0, 1)
    const next = code.split('')
    next[index] = digit
    const nextStr = next.join('')
    onChange(nextStr)
    if (digit) {
      if (index < CELL_COUNT - 1) {
        focusCell(index + 1)
      } else if (onComplete && nextStr.length === CELL_COUNT) {
        onComplete(nextStr)
      }
    } else if (index > 0) {
      focusCell(index - 1)
    }
  }

  return (
    <View style={styles.container} testID={testID}>
      <Text
        accessibilityLiveRegion="polite"
        testID={`${testID ? `${testID}-` : ''}error-announce`}
        style={styles.announce}>
        {announce}
      </Text>
      <View style={styles.row}>
        {Array.from({ length: CELL_COUNT }, (_, index) => {
          const cellValue = code[index] ?? ''
          const focused = focusIndex === index
          return (
            <View key={index} style={styles.cellContainer}>
              <TextInput
                ref={(ref) => {
                  inputRefs.current[index] = ref
                }}
                accessible
                accessibilityRole="text"
                accessibilityLabel={`${t('otp.cell')} ${index + 1}`}
                accessibilityState={{
                  disabled,
                }}
                maxLength={1}
                value={cellValue}
                onChangeText={handleChangeText(index)}
                keyboardType="numeric"
                textAlign="center"
                style={[
                  styles.cell,
                  ...interactionStyles({
                    disabled,
                    focused,
                    error: !!error,
                  }),
                ]}
                testID={cellTestIds?.[index] ?? `${testID ? `${testID}-` : ''}cell-${index + 1}`}
                autoFocus={index === 0 && !disabled && !cellValue}
              />
            </View>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { width: '100%', marginBottom: 8 },
  announce: {
    position: 'absolute',
    opacity: 0,
    width: 0,
    height: 0,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  cellContainer: { flex: 1 },
  cell: {
    width: sizes.otpCell,
    height: sizes.otpCell,
    borderRadius: radii.tile,
    borderWidth: 1,
    borderColor: colors.hairline,
    color: colors.white,
    textAlign: 'center',
    fontFamily: theme.fontFamily[500],
  },
})
