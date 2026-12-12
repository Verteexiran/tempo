import * as React from 'react'
import { StyleSheet, View, ViewStyle } from 'react-native'

import { Card } from './Card'
import { SectionHeader } from './SectionHeader'
import { Sparkline } from './Sparkline'
import { NumberWithUnit } from './NumberWithUnit'
import { StaleDataBadge } from './StaleDataBadge'
import { InsufficientDataNotice } from './InsufficientDataNotice'
import { EmptyState } from './EmptyState'
import { Text } from './Text'

import { spacing } from '@/theme/tokens'
import { t } from '@/i18n/index'
import { formatMeasurement } from '@/i18n/formatters'

export type ChartStatus =
  'idle' | 'pending' | 'succeeded' | 'failed' | 'stale' | 'insufficient' | 'empty'

interface ChartContainerProps {
  title: string
  points: (number | null)[]
  unit: string
  status: ChartStatus
  value?: number | null
  source?: string
  observedAt?: Date
  action?: string
  onAction?: () => void
  testID?: string
  style?: ViewStyle
}

/**
 * Trend chart container: SVG line/area chart with empty/insufficient/stale
 * states and an accessible text summary. Charts never draw missing points as
 * zero — gaps are rendered as gaps.
 */
export function ChartContainer({
  title,
  points,
  unit,
  status,
  value,
  source,
  observedAt,
  action,
  onAction,
  testID,
  style,
}: ChartContainerProps) {
  const validPoints = points.filter((p) => p !== null)
  const hasValue = value !== null && value !== undefined
  const summary = buildSummary(title, value, unit, status, source, observedAt)

  return (
    <Card testID={testID} style={style} padding={spacing.screenPadding / 2}>
      <SectionHeader
        title={title}
        action={action}
        onAction={onAction}
        testID={`${testID ? `${testID}-` : ''}header`}
      />
      <View style={styles.content}>
        {status === 'empty' && (
          <EmptyState
            title={t('emptyState.title')}
            body={t('emptyState.body')}
            testID={`${testID ? `${testID}-` : ''}empty`}
          />
        )}
        {status === 'insufficient' && (
          <InsufficientDataNotice testID={`${testID ? `${testID}-` : ''}insufficient`} />
        )}
        {status === 'pending' && (
          <View style={styles.placeholder}>
            <Text variant="caption" color="muted">
              {t('status.pending')}
            </Text>
          </View>
        )}
        {(status === 'succeeded' || status === 'stale') && validPoints.length >= 2 && (
          <View style={styles.chartWrap}>
            <Sparkline points={points} testID={`${testID ? `${testID}-` : ''}sparkline`} />
            {hasValue && <NumberWithUnit value={formatMeasurement(value, unit)} unit={unit} />}
          </View>
        )}
        {status === 'failed' && (
          <View style={styles.placeholder}>
            <Text variant="caption" color="danger">
              {t('status.failed')}
            </Text>
          </View>
        )}
        {(source || observedAt) && status !== 'empty' && status !== 'insufficient' && (
          <StaleDataBadge
            source={source ?? t('common.unknown')}
            observedAt={observedAt ?? new Date()}
            testID={`${testID ? `${testID}-` : ''}stale`}
          />
        )}
        <Text variant="caption" color="muted" style={styles.summary} accessibilityLabel={summary}>
          {summary}
        </Text>
      </View>
    </Card>
  )
}

function buildSummary(
  title: string,
  value: number | null | undefined,
  unit: string,
  status: ChartStatus,
  source?: string,
  observedAt?: Date,
): string {
  const parts: string[] = [title]
  if (status === 'empty') {
    parts.push(t('emptyState.title'))
  } else if (status === 'insufficient') {
    parts.push(t('insufficientData.title'))
  } else if (status === 'failed') {
    parts.push(t('status.failed'))
  } else if (status === 'pending') {
    parts.push(t('status.pending'))
  } else {
    if (value !== undefined && value !== null) {
      parts.push(formatMeasurement(value, unit))
    }
    if (source) parts.push(`${t('chart.source')}: ${source}`)
    if (observedAt) {
      parts.push(`${t('chart.lastUpdate')}: ${observedAt.toLocaleString()}`)
    }
  }
  return parts.join(t('common.separator'))
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.controlGap,
  } as ViewStyle,
  chartWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.rowGap,
  } as ViewStyle,
  placeholder: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  summary: {
    marginTop: 4,
  },
})
