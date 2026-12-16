import React from 'react'
import { StyleSheet, View } from 'react-native'

import type { ScreenId } from '@/app/navigation/generated/screens'

import { Button } from '@/components/Button'
import { Row } from '@/components/Row'
import { Screen } from '@/components/Screen'
import { Text } from '@/components/Text'
import { useAppNavigation } from '@/app/navigation/useNavigation'
import { t } from '@/i18n'
import { borderWidths, colors, radii, spacing } from '@/theme/tokens'

type Factor = {
  target: ScreenId
  testID: string
  title: string
  description: string
}

export function H01DailyBriefScreen() {
  const navigation = useAppNavigation()
  const factors: readonly Factor[] = [
    {
      target: 'S-05',
      testID: 'navigate-S-05',
      title: t('h01.factorSleep'),
      description: t('h01.factorSleepDesc'),
    },
    {
      target: 'S-06',
      testID: 'navigate-S-06',
      title: t('h01.factorActivity'),
      description: t('h01.factorActivityDesc'),
    },
    {
      target: 'S-04',
      testID: 'navigate-S-04',
      title: t('h01.factorHeartRate'),
      description: t('h01.factorHeartRateDesc'),
    },
    {
      target: 'H-06',
      testID: 'navigate-H-06',
      title: t('h01.factorDataFreshness'),
      description: t('h01.factorDataFreshnessDesc'),
    },
  ]

  return (
    <Screen testID="H-01" scroll>
      <View style={styles.content}>
        <View style={styles.heading}>
          <Text variant="h2" color="white">
            {t('h01.title')}
          </Text>
          <Text variant="caption" color="muted">
            {t('h01.subtitle')}
          </Text>
        </View>

        <View style={styles.card} testID="daily-summary-card">
          <Text variant="rowName" color="white">
            {t('h01.dailySummary')}
          </Text>
          <Text variant="caption" color="muted" testID="daily-summary-empty">
            {t('h01.summaryEmpty')}
          </Text>
        </View>

        <View style={styles.section}>
          <Text variant="h2" color="white">
            {t('h01.factorsTitle')}
          </Text>
          {factors.map((factor) => (
            <Row
              key={factor.testID}
              name={factor.title}
              desc={factor.description}
              testID={factor.testID}
              accessibilityLabel={`${factor.title}${t('common.separator')}${factor.description}`}
              onPress={() => navigation.navigate(factor.target)}
            />
          ))}
        </View>

        <View style={styles.card} testID="recommendation-summary-card">
          <Text variant="rowName" color="white">
            {t('h01.recommendationSummary')}
          </Text>
          <Text variant="caption" color="muted" testID="recommendation-summary-empty">
            {t('h01.recommendationEmpty')}
          </Text>
        </View>

        <View style={styles.actions}>
          <Button
            label={t('h01.actionInsightDetail')}
            testID="action-insight-detail"
            accessibilityLabel={t('h01.actionInsightDetail')}
            onPress={() => navigation.navigate('H-02')}
          />
          <Button
            label={t('h01.actionRecommendationDetail')}
            testID="action-recommendation-detail"
            accessibilityLabel={t('h01.actionRecommendationDetail')}
            onPress={() => navigation.navigate('H-03')}
          />
          <Button
            label={t('h01.actionAssistant')}
            testID="action-assistant"
            accessibilityLabel={t('h01.actionAssistant')}
            onPress={() => navigation.navigate('AI-01')}
          />
        </View>
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: { flex: 1, gap: spacing.sectionGap },
  heading: { gap: spacing.controlGap },
  section: { gap: spacing.controlGap },
  actions: { gap: spacing.controlGap },
  card: {
    gap: spacing.rowGap,
    borderWidth: borderWidths.hairline,
    borderColor: colors.hairline,
    borderRadius: radii.tile,
    padding: spacing.rowPaddingHorizontal,
  },
})
