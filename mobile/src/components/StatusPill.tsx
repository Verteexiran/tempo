import * as React from 'react'
import { StyleSheet, View, ViewStyle } from 'react-native'

import { Text } from './Text'

import { sizes, radii, colors, borderWidths, spacing } from '@/theme/tokens'

export type StatusVariant = 'good' | 'warn' | 'neutral' | 'danger'

const variantColor: Record<StatusVariant, keyof typeof colors> = {
  good: 'mint',
  warn: 'amber',
  neutral: 'subtle',
  danger: 'danger',
}

interface StatusPillProps {
  variant: StatusVariant
  label: string
  testID?: string
  style?: ViewStyle
}

export function StatusPill({ variant, label, testID, style }: StatusPillProps) {
  const colorName = variantColor[variant]

  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={`${label} (${variant})`}
      testID={testID}
      style={[
        styles.pill,
        {
          borderColor: colors.hairline,
        },
        style,
      ]}>
      <View
        style={[
          {
            width: sizes.statusDot,
            height: sizes.statusDot,
            borderRadius: radii.pill,
            backgroundColor: colors[colorName],
          },
          styles.dot,
        ]}
      />
      <Text variant="caption" color="muted" style={styles.text}>
        {label}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    height: sizes.statusPillHeight,
    borderRadius: radii.pill,
    borderWidth: borderWidths.hairline,
    paddingHorizontal: spacing.controlGap,
  },
  dot: { marginRight: spacing.controlGap },
  text: {},
})
