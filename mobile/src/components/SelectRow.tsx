import * as React from 'react'
import { StyleSheet, TouchableOpacity, View, ViewStyle } from 'react-native'
import { ChevronRight } from 'lucide-react-native'

import { Text } from './Text'
import { Icon } from './Icon'
import { interactionStyles } from './_interaction'

import { spacing, sizes } from '@/theme/tokens'

interface SelectRowProps {
  label: string
  value: string
  onPress?: () => void
  disabled?: boolean
  accessibilityLabel?: string
  testID?: string
  style?: ViewStyle
}

export function SelectRow({
  label,
  value,
  onPress,
  disabled = false,
  accessibilityLabel,
  testID,
  style,
}: SelectRowProps) {
  const handlePress = () => {
    if (!disabled && onPress) {
      onPress()
    }
  }

  return (
    <TouchableOpacity
      accessible
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? `${label}: ${value}`}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={handlePress}
      testID={testID}
      style={[styles.row, style, ...interactionStyles({ disabled })]}>
      <View style={styles.body}>
        <Text variant="rowName" color="white" style={styles.label}>
          {label}
        </Text>
        <Text variant="caption" color="muted" style={styles.value}>
          {value}
        </Text>
      </View>
      <Icon icon={ChevronRight} size={sizes.iconSize} color="subtle" />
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
  body: { flex: 1 },
  label: { flex: 1 },
  value: { flex: 1 },
})
