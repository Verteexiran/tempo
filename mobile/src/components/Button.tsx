import * as React from 'react'
import { ActivityIndicator, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native'

import { Text } from './Text'
import { useInteractionState, interactionStyles } from './_interaction'

import { radii, sizes, colors, spacing, ColorName } from '@/theme/tokens'
import { t } from '@/i18n'

export type ButtonVariant = 'primary' | 'secondary' | 'destructive' | 'link'

interface ButtonProps {
  variant?: ButtonVariant
  label: string
  loadingLabel?: string
  onPress?: () => void
  disabled?: boolean
  loading?: boolean
  pending?: boolean
  accessibilityLabel?: string
  testID?: string
  style?: ViewStyle
}

const variantFill: Record<ButtonVariant, ColorName | undefined> = {
  primary: 'mint',
  secondary: undefined,
  destructive: undefined,
  link: undefined,
}

const variantBorder: Record<ButtonVariant, ColorName | undefined> = {
  primary: undefined,
  secondary: 'hairline',
  destructive: 'danger',
  link: undefined,
}

const variantText: Record<ButtonVariant, ColorName> = {
  primary: 'onMint',
  secondary: 'white',
  destructive: 'danger',
  link: 'mint',
}

export function Button({
  variant = 'primary',
  label,
  loadingLabel,
  onPress,
  disabled = false,
  loading = false,
  pending = false,
  accessibilityLabel,
  testID,
  style,
}: ButtonProps) {
  const { state, bind } = useInteractionState()
  const busy = loading || pending
  const isDisabled = disabled || busy
  const effectiveOnPress = isDisabled ? undefined : onPress

  const fill = variantFill[variant]
  const border = variantBorder[variant]
  const textColor = variantText[variant]

  const base: ViewStyle = {
    minHeight: sizes.buttonMinHeight,
    borderRadius: radii.card,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    ...(fill !== undefined ? { backgroundColor: colors[fill] } : {}),
    ...(border !== undefined ? { borderColor: colors[border], borderWidth: 1 } : {}),
  }

  const pressedA11y = state.pressed ? `${t('common.separator')}${t('a11y.pressed')}` : ''
  const busyA11y = busy ? `${t('common.separator')}${t('a11y.busy')}` : ''
  const disabledA11y = isDisabled && !busy ? `${t('common.separator')}${t('a11y.disabled')}` : ''

  const computedAccessibilityLabel =
    accessibilityLabel ?? `${label}${pressedA11y}${busyA11y}${disabledA11y}`

  return (
    <TouchableOpacity
      accessible
      accessibilityRole="button"
      accessibilityLabel={computedAccessibilityLabel}
      accessibilityState={{ disabled: isDisabled, busy }}
      disabled={isDisabled}
      onPress={effectiveOnPress}
      testID={testID}
      style={[base, style, ...interactionStyles({ ...state, disabled: isDisabled })]}
      {...bind}>
      {loading ? (
        <ActivityIndicator size="small" color={colors.mint} style={styles.spinner} />
      ) : (
        <Text variant="body" color={textColor as ColorName}>
          {pending || loading ? (loadingLabel ?? label) : label}
        </Text>
      )}
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  spinner: { marginEnd: spacing.controlGap },
})
