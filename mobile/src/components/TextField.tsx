import * as React from 'react'
import { StyleSheet, TextInput, TextInputChangeEventData, View, ViewStyle } from 'react-native'

import { Text } from './Text'
import { useInteractionState, interactionStyles } from './_interaction'

import { radii, sizes, colors } from '@/theme/tokens'
import { toLatinDigits } from '@/i18n/digits'

export type KeyboardType =
  'default' | 'numeric' | 'phone-pad' | 'email-address' | 'password' | 'number-pad'

export interface TextFieldProps {
  label?: string
  hint?: string
  error?: string
  value: string
  onChangeText: (text: string) => void
  onFocus?: () => void
  onBlur?: () => void
  readOnly?: boolean
  disabled?: boolean
  startAdornment?: React.ReactNode
  endAdornment?: React.ReactNode
  keyboardType?: KeyboardType
  secureTextEntry?: boolean
  normalizeDigits?: boolean
  accessibilityLabel?: string
  testID?: string
  style?: ViewStyle
  inputContainerStyle?: ViewStyle
}

export function TextField({
  label,
  hint,
  error,
  value,
  onChangeText,
  readOnly = false,
  disabled = false,
  startAdornment,
  endAdornment,
  keyboardType = 'default',
  secureTextEntry = false,
  normalizeDigits = keyboardType === 'numeric' || keyboardType === 'phone-pad',
  accessibilityLabel,
  testID,
  style,
  inputContainerStyle,
}: TextFieldProps) {
  const { state, bind } = useInteractionState()
  const isDisabled = disabled || readOnly

  const handleChangeText = (text: TextInputChangeEventData | string) => {
    const raw = typeof text === 'string' ? text : text.text
    const normalized = normalizeDigits ? toLatinDigits(raw) : raw
    onChangeText(normalized)
  }

  const errorText = error
  const showError = !!errorText && !isDisabled

  const computedAccessibilityLabel =
    accessibilityLabel ??
    [
      label,
      hint,
      showError ? errorText : undefined,
      state.focused ? 'فوکوس شده' : undefined,
      isDisabled ? 'غیرفعال' : undefined,
    ]
      .filter(Boolean)
      .join('، ')

  const inputStyle: ViewStyle = {
    minHeight: sizes.inputMinHeight,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.hairline,
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 10,
  }

  return (
    <View style={styles.container} testID={testID}>
      {label && (
        <Text variant="caption" color="muted" style={styles.label}>
          {label}
        </Text>
      )}
      <View style={[styles.inputRow, inputContainerStyle]}>
        {startAdornment !== undefined && <View style={styles.adornment}>{startAdornment}</View>}
        <TextInput
          accessible
          accessibilityRole="text"
          accessibilityLabel={computedAccessibilityLabel}
          accessibilityState={{
            disabled: isDisabled,
          }}
          editable={!isDisabled}
          value={value}
          onChangeText={handleChangeText}
          keyboardType={
            keyboardType as unknown as React.ComponentProps<typeof TextInput>['keyboardType']
          }
          secureTextEntry={secureTextEntry}
          style={[
            styles.input,
            inputStyle,
            ...interactionStyles({
              disabled: isDisabled,
              pressed: state.pressed,
              focused: state.focused,
              error: showError,
            }),
            style,
          ]}
          testID={testID ? `${testID}-input` : undefined}
          {...bind}
        />
        {endAdornment !== undefined && <View style={styles.adornment}>{endAdornment}</View>}
      </View>
      {showError ? (
        <Text variant="caption" color="danger" style={styles.helper}>
          {errorText}
        </Text>
      ) : hint ? (
        <Text variant="caption" color="subtle" style={styles.helper}>
          {hint}
        </Text>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { width: '100%' },
  label: { marginBottom: 6 },
  inputRow: { flexDirection: 'row', alignItems: 'center', overflow: 'hidden' },
  adornment: { paddingHorizontal: 6 },
  input: { flex: 1, minHeight: sizes.inputMinHeight },
  helper: { marginTop: 4 },
})
