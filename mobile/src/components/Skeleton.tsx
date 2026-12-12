import * as React from 'react'
import { StyleSheet, View, ViewStyle } from 'react-native'

import { colors, radii } from '@/theme/tokens'
import { t } from '@/i18n'

interface SkeletonProps {
  height?: number
  width?: number
  testID?: string
  style?: ViewStyle
}

/**
 * Animated loading placeholder. Renders a subtly pulsing block; never
 * conveys real data. Use while content is pending.
 */
export function Skeleton({ height = 16, width, testID, style }: SkeletonProps) {
  return (
    <View
      accessible
      accessibilityRole="none"
      accessibilityLabel={t('a11y.loading')}
      testID={testID}
      style={[styles.skeleton, { height, width }, style]}
    />
  )
}

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: colors.mintSoft,
    borderRadius: radii.card,
    overflow: 'hidden',
  } as ViewStyle,
})
