import * as React from 'react'
import { StyleSheet, TouchableOpacity, View, ViewStyle } from 'react-native'
import { type LucideProps } from 'lucide-react-native'

import { Tile } from './Tile'
import { Text } from './Text'
import { NumberWithUnit } from './NumberWithUnit'
import { Sparkline } from './Sparkline'
import { StatusPill } from './StatusPill'

import { radii, sizes, colors, spacing, borderWidths } from '@/theme/tokens'
import { t } from '@/i18n/index'

export type MetricStatus = 'good' | 'warn' | 'danger' | 'neutral'

interface MetricCellProps {
  icon: React.ComponentType<LucideProps>
  name: string
  value: number | string | null | undefined
  unit: string
  status?: MetricStatus
  reason?: string // shown when value is null; explains why no value
  sparkline?: (number | null)[]
  onPress?: () => void
  disabled?: boolean
  testID?: string
  accessibilityLabel?: string
  style?: ViewStyle
}

/**
 * Metric tile: icon + name + NumberWithUnit + optional Sparkline + status
 * tone. A metric with no value renders "—" plus reason text — never 0.
 */
export function MetricCell({
  icon: IconComponent,
  name,
  value,
  unit,
  status,
  reason,
  sparkline,
  onPress,
  disabled = false,
  testID,
  accessibilityLabel,
  style,
}: MetricCellProps) {
  const hasValue = value !== null && value !== undefined
  const displayValue = hasValue ? value : t('metric.notAvailable')
  const statusVariant: 'good' | 'warn' | 'neutral' | 'danger' =
    status === 'good'
      ? 'good'
      : status === 'warn'
        ? 'warn'
        : status === 'danger'
          ? 'danger'
          : 'neutral'

  const handlePress = () => {
    if (!disabled && onPress) {
      onPress()
    }
  }

  return (
    <TouchableOpacity
      accessible
      accessibilityRole="button"
      accessibilityLabel={
        accessibilityLabel ??
        [name, hasValue ? String(value) : t('metric.notAvailable'), reason]
          .filter(Boolean)
          .join(t('common.separator'))
      }
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={handlePress}
      testID={testID}
      style={[styles.cell, style, ...interactionMetricStyles({ disabled })]}>
      <View style={styles.tileWrap}>
        <Tile
          icon={IconComponent}
          active={status === 'good'}
          disabled={disabled}
          testID={`${testID ? `${testID}-` : ''}icon`}
        />
      </View>
      <View style={styles.content}>
        <Text variant="rowName" color="white" style={styles.name} numberOfLines={1}>
          {name}
        </Text>
        <View style={styles.valueRow}>
          <NumberWithUnit value={displayValue} unit={unit} />
          {sparkline && sparkline.length > 0 && (
            <Sparkline points={sparkline} testID={`${testID ? `${testID}-` : ''}sparkline`} />
          )}
          {status && <StatusPill variant={statusVariant} label={status} />}
        </View>
        {!hasValue && reason && (
          <Text
            variant="caption"
            color="muted"
            style={styles.reason}
            testID={`${testID ? `${testID}-` : ''}reason`}>
            {reason}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  )
}

function interactionMetricStyles(args: { disabled?: boolean }) {
  const styles: ViewStyle[] = []
  if (args.disabled) {
    styles.push({ opacity: 0.5 })
  }
  return styles
}

const styles = StyleSheet.create({
  cell: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: sizes.metricCellMinHeight,
    padding: sizes.metricCellPadding,
    gap: sizes.metricCellGap,
    borderWidth: borderWidths.hairline,
    borderColor: colors.hairline,
    borderRadius: radii.card,
    backgroundColor: colors.elevated,
  } as ViewStyle,
  tileWrap: {
    width: sizes.tile,
    height: sizes.tile,
  },
  content: {
    flex: 1,
    gap: 4,
  },
  name: {},
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.controlGap,
  },
  reason: {},
})
