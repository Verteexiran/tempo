import * as React from 'react'
import { StyleSheet, TouchableOpacity, View, ViewStyle } from 'react-native'

import { Text } from './Text'
import { interactionStyles } from './_interaction'

import { radii, sizes, colors, spacing } from '@/theme/tokens'

interface ToggleProps {
  value: boolean
  onValueChange?: (value: boolean) => void
  disabled?: boolean
  label?: string
  accessibilityLabel?: string
  testID?: string
  style?: ViewStyle
}

export function Toggle({
  value,
  onValueChange,
  disabled = false,
  label,
  accessibilityLabel,
  testID,
  style,
}: ToggleProps) {
  const handlePress = () => {
    if (!disabled && onValueChange) {
      onValueChange(!value)
    }
  }

  return (
    <TouchableOpacity
      accessible
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel ?? label ?? ''}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      onPress={handlePress}
      testID={testID}
      style={[styles.row, style, ...interactionStyles({ disabled, selected: value })]}>
      <View style={styles.trackContainer}>
        <View
          style={[
            styles.track,
            {
              borderColor: value ? colors.mint : colors.muted,
              backgroundColor: value ? colors.mint : colors.surface,
            },
          ]}>
          <View
            style={[
              styles.thumb,
              { start: value ? sizes.toggleTrack.width - sizes.toggleThumb : 0 },
            ]}
          />
        </View>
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
  trackContainer: { width: sizes.toggleTrack.width, height: sizes.toggleTrack.height },
  track: {
    flex: 1,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  thumb: {
    width: sizes.toggleThumb,
    height: sizes.toggleThumb,
    borderRadius: radii.pill,
    backgroundColor: colors.white,
    position: 'absolute',
  },
  label: { flex: 1 },
})
