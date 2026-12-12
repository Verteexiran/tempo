import * as React from 'react'
import { StyleSheet, View, ViewStyle } from 'react-native'

import { Text } from './Text'

import { colors, radii, sizes, spacing } from '@/theme/tokens'
import { formatRelative } from '@/i18n/formatters'
import { t } from '@/i18n'

interface StaleDataBadgeProps {
  source: string
  observedAt: Date
  testID?: string
  style?: ViewStyle
}

/**
 * Shows source + relative age (Jalali) so staleness is visible.
 * Stale is not fresh.
 */
export function StaleDataBadge({ source, observedAt, testID, style }: StaleDataBadgeProps) {
  const age = formatRelative(observedAt)

  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={`${source}${t('common.separator')}${age}`}
      testID={testID}
      style={[styles.badge, style]}>
      <Text variant="caption" color="subtle" style={styles.dot} />
      <Text variant="caption" color="subtle" style={styles.text}>
        {`${source} · ${age}`}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    height: sizes.statusPillHeight,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.hairline,
    paddingHorizontal: spacing.controlGap,
  } as ViewStyle,
  dot: {
    width: sizes.statusDot,
    height: sizes.statusDot,
    borderRadius: radii.pill,
    backgroundColor: colors.subtle,
    marginEnd: spacing.controlGap,
  },
  text: {},
})
