import * as React from 'react'
import { StyleSheet, TouchableOpacity, View, ViewStyle } from 'react-native'

import { Text } from './Text'
import { interactionStyles } from './_interaction'

import { theme, sizes, colors, spacing, ColorName } from '@/theme/tokens'

interface CheckboxProps {
  checked: boolean
  onChange?: (checked: boolean) => void
  disabled?: boolean
  label?: string
  accessibilityLabel?: string
  testID?: string
  style?: ViewStyle
}

export function Checkbox({
  checked,
  onChange,
  disabled = false,
  label,
  accessibilityLabel,
  testID,
  style,
}: CheckboxProps) {
  const handlePress = () => {
    if (!disabled && onChange) {
      onChange(!checked)
    }
  }

  const borderColor: ColorName = checked ? 'mint' : 'hairline'

  return (
    <TouchableOpacity
      accessible
      accessibilityRole="checkbox"
      accessibilityLabel={accessibilityLabel ?? label ?? ''}
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      onPress={handlePress}
      testID={testID}
      style={[styles.row, style, ...interactionStyles({ disabled, selected: checked })]}>
      <View
        style={[
          styles.box,
          {
            borderColor: colors[borderColor],
            backgroundColor: checked ? colors.mint : undefined,
          },
        ]}>
        {checked && (
          <Text variant="body" color="onMint" style={styles.check}>
            ✓
          </Text>
        )}
      </View>
      {label && (
        <Text variant="body" color={disabled ? 'muted' : 'white'} style={styles.label}>
          {label}
        </Text>
      )}
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.controlGap },
  box: {
    width: sizes.check,
    height: sizes.check,
    borderWidth: 1,
  },
  check: {
    fontSize: theme.typography.body.fontSize,
    lineHeight: theme.typography.body.lineHeight,
    textAlign: 'center',
  },
  label: { flex: 1 },
})
