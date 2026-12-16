import React from 'react'
import { StyleSheet, View } from 'react-native'
import { Activity, Heart, Moon, RotateCcw } from 'lucide-react-native'

import type { ScreenId } from '@/app/navigation/generated/screens'

import { MetricCell } from '@/components/MetricCell'
import { MetricGrid } from '@/components/MetricGrid'
import { Row } from '@/components/Row'
import { Screen } from '@/components/Screen'
import { Text } from '@/components/Text'
import { useMetricFreshness } from '@/features/home/hooks/useMetricFreshness'
import { useAppNavigation } from '@/app/navigation/useNavigation'
import { t } from '@/i18n'
import { borderWidths, colors, radii, spacing } from '@/theme/tokens'

type HomeDestination = {
  target: ScreenId
  testID: string
  title: string
  description: string
}

export function H00HomeDashboardScreen() {
  const navigation = useAppNavigation()
  const { data: metricFreshness, error: freshnessError } = useMetricFreshness()
  const indicatorDestinations: readonly HomeDestination[] = [
    {
      target: 'S-05',
      testID: 'navigate-S-05',
      title: t('home.sleep'),
      description: t('home.sleepUnavailable'),
    },
    {
      target: 'S-04',
      testID: 'navigate-S-04',
      title: t('home.heartRate'),
      description: t('home.heartRateUnavailable'),
    },
    {
      target: 'S-06',
      testID: 'navigate-S-06',
      title: t('home.activity'),
      description: t('home.activityUnavailable'),
    },
    {
      target: 'S-07',
      testID: 'navigate-S-07',
      title: t('home.recovery'),
      description: t('home.recoveryUnavailable'),
    },
  ]
  const detailDestinations: readonly HomeDestination[] = [
    {
      target: 'H-02',
      testID: 'navigate-H-02',
      title: t('home.insight'),
      description: t('home.insightUnavailable'),
    },
    {
      target: 'H-03',
      testID: 'navigate-H-03',
      title: t('home.recommendation'),
      description: t('home.recommendationUnavailable'),
    },
  ]
  const shortcutDestinations: readonly HomeDestination[] = [
    {
      target: 'H-01',
      testID: 'navigate-H-01',
      title: t('home.dailyBrief'),
      description: t('home.dailyBriefDescription'),
    },
    {
      target: 'S-00',
      testID: 'navigate-S-00',
      title: t('home.healthOverview'),
      description: t('home.healthOverviewDescription'),
    },
    {
      target: 'H-06',
      testID: 'navigate-H-06',
      title: t('home.dataFreshnessTitle'),
      description: t('home.dataFreshnessDescription'),
    },
    {
      target: 'H-07',
      testID: 'navigate-H-07',
      title: t('home.quickLog'),
      description: t('home.quickLogDescription'),
    },
    {
      target: 'H-04',
      testID: 'navigate-H-04',
      title: t('home.notifications'),
      description: t('home.notificationsDescription'),
    },
    {
      target: 'SOS-00',
      testID: 'navigate-SOS-00',
      title: t('home.sosPreview'),
      description: t('home.sosPreviewDescription'),
    },
  ]
  const renderDestinations = (destinations: readonly HomeDestination[]) =>
    destinations.map((destination) => (
      <Row
        key={destination.testID}
        name={destination.title}
        desc={destination.description}
        testID={destination.testID}
        accessibilityLabel={`${destination.title}${t('common.separator')}${destination.description}`}
        onPress={() => navigation.navigate(destination.target)}
      />
    ))
  const metricTiles = [
    {
      metric: 'sleep',
      testID: 'metric-sleep',
      target: 'S-05',
      name: t('home.sleep'),
      unavailable: t('home.sleepUnavailable'),
      icon: Moon,
    },
    {
      metric: 'heart_rate',
      testID: 'metric-heart_rate',
      target: 'S-04',
      name: t('home.heartRate'),
      unavailable: t('home.heartRateUnavailable'),
      icon: Heart,
    },
    {
      metric: 'activity',
      testID: 'metric-activity',
      target: 'S-06',
      name: t('home.activity'),
      unavailable: t('home.activityUnavailable'),
      icon: Activity,
    },
    {
      metric: 'recovery',
      testID: 'metric-recovery',
      target: 'S-07',
      name: t('home.recovery'),
      unavailable: t('home.recoveryUnavailable'),
      icon: RotateCcw,
    },
  ] as const

  return (
    <Screen testID="H-00" scroll>
      <View style={styles.content}>
        <View style={styles.heading}>
          <Text variant="h2" color="white">
            {t('home.dashboardTitle')}
          </Text>
          <Text variant="caption" color="muted">
            {t('home.dashboardSubtitle')}
          </Text>
        </View>

        <View style={styles.statusCard} testID="today-status-card">
          <Text variant="rowName" color="white">
            {t('home.todayStatus')}
          </Text>
          <Text variant="body" color="amber" testID="score-unavailable">
            {t('home.scoreUnavailableTitle')}
          </Text>
          <Text variant="caption" color="muted">
            {t('home.scoreUnavailableBody')}
          </Text>
        </View>

        <View style={styles.section}>
          <Text variant="h2" color="white">
            {t('home.todayIndicators')}
          </Text>
          {freshnessError && (
            <Text variant="caption" color="danger" testID="metric-freshness-error">
              {t('errors.generic')}
            </Text>
          )}
          <MetricGrid testID="today-indicators-grid">
            {metricTiles.map((metric) => {
              const freshness = metricFreshness?.find((item) => item.metric === metric.metric)
              const reason =
                freshness?.freshness === 'fresh'
                  ? t('home.metricFreshValueUnavailable')
                  : freshness?.freshness === 'stale'
                    ? t('home.metricStale')
                    : metric.unavailable
              const navigationTestID = indicatorDestinations.find(
                (destination) => destination.target === metric.target,
              )?.testID

              return (
                <View key={metric.metric} testID={metric.testID} style={styles.metricTile}>
                  <MetricCell
                    icon={metric.icon}
                    name={metric.name}
                    value={null}
                    unit=""
                    reason={reason}
                    testID={navigationTestID}
                    onPress={() => navigation.navigate(metric.target)}
                  />
                </View>
              )
            })}
          </MetricGrid>
        </View>

        <View style={styles.section}>{renderDestinations(detailDestinations)}</View>

        <View style={styles.section}>
          <Text variant="h2" color="white">
            {t('home.shortcuts')}
          </Text>
          {renderDestinations(shortcutDestinations)}
        </View>
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: { flex: 1, gap: spacing.sectionGap },
  heading: { gap: spacing.controlGap },
  section: { gap: spacing.controlGap },
  metricTile: { flex: 1 },
  statusCard: {
    gap: spacing.rowGap,
    borderWidth: borderWidths.hairline,
    borderColor: colors.hairline,
    borderRadius: radii.tile,
    padding: spacing.rowPaddingHorizontal,
  },
})
