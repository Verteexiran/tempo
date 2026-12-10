import * as React from 'react'
import { StyleSheet, TouchableOpacity, View, ViewStyle } from 'react-native'

import { Text } from './Text'
import { interactionStyles } from './_interaction'

import { spacing, sizes, colors, radii } from '@/theme/tokens'

interface RadioRowProps {
  value: string
  selectedValue: string
  onSelect?: (value: string) => void
  label: string
  disabled?: boolean
  accessibilityLabel?: string
  testID?: string
  style?: ViewStyle
}

export function RadioRow({
  value,
  selectedValue,
  onSelect,
  label,
  disabled = false,
  accessibilityLabel,
  testID,
  style,
}: RadioRowProps) {
  const selected = value === selectedValue

  const handlePress = () => {
    if (!disabled && onSelect) {
      onSelect(value)
    }
  }

  return (
    <TouchableOpacity
      accessible
      accessibilityRole="radio"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ checked: selected, disabled }}
      disabled={disabled}
      onPress={handlePress}
      testID={testID}
      style={[styles.row, style, ...interactionStyles({ disabled, selected })]}>
      <View
        style={[
          styles.radio,
          {
            borderColor: selected ? colors.mint : colors.hairline,
            backgroundColor: selected ? colors.mintSoft : undefined,
          },
        ]}>
        {selected && <View style={styles.dot} />}
      </View>
      <Text variant="rowName" color={disabled ? 'muted' : 'white'} style={styles.label}>
        {label}
      </Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: spacing.rowMinHeight,
    paddingVertical: spacing.rowPaddingVertical,
    paddingHorizontal: spacing.rowPaddingHorizontal,
    gap: spacing.controlGap,
  },
  radio: {
    width: sizes.check,
    height: sizes.check,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  dot: {
    width: sizes.statusDot,
    height: sizes.statusDot,
    borderRadius: radii.pill,
    backgroundColor: colors.mint,
  },
  label: { flex: 1 },
})
