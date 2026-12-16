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

type Evidence = {
  target: ScreenId
  testID: string
  title: string
  description: string
}

export function H02InsightDetailScreen() {
  const navigation = useAppNavigation()
  const evidence: readonly Evidence[] = [
    {
      target: 'S-05',
      testID: 'evidence-factor',
      title: t('h02.evidenceContributingFactor'),
      description: t('h02.evidenceContributingFactorDesc'),
    },
    {
      target: 'DVC-04',
      testID: 'evidence-source',
      title: t('h02.evidenceSource'),
      description: t('h02.evidenceSourceDesc'),
    },
    {
      target: 'H-06',
      testID: 'evidence-received',
      title: t('h02.evidenceReceivedTime'),
      description: t('h02.evidenceUnavailable'),
    },
    {
      target: 'H-06',
      testID: 'evidence-quality',
      title: t('h02.evidenceQualityCoverage'),
      description: t('h02.evidenceUnavailable'),
    },
  ]

  return (
    <Screen testID="H-02" scroll>
      <View style={styles.content}>
        <View style={styles.heading}>
          <Text variant="h2" color="white">
            {t('h02.title')}
          </Text>
          <Text variant="caption" color="muted">
            {t('h02.subtitle')}
          </Text>
        </View>

        <View style={styles.card} testID="insight-card">
          <Text variant="caption" color="muted">
            {t('h02.insightStatus')}
          </Text>
          <Text variant="body" color="white" testID="insight-unavailable">
            {t('h02.insightUnavailable')}
          </Text>
          <Text variant="caption" color="muted" testID="not-medical-interpretation">
            {t('h02.notMedicalInterpretation')}
          </Text>
        </View>

        <View style={styles.section}>
          <Text variant="h2" color="white">
            {t('h02.evidenceTitle')}
          </Text>
          {evidence.map((item) => (
            <Row
              key={item.testID}
              name={item.title}
              desc={item.description}
              testID={item.testID}
              accessibilityLabel={`${item.title}${t('common.separator')}${item.description}`}
              onPress={() => navigation.navigate(item.target)}
            />
          ))}
        </View>

        <View style={styles.warning} testID="data-quality-warning">
          <Text variant="caption" color="amber">
            {t('h02.dataQualityWarning')}
          </Text>
        </View>

        <View style={styles.actions}>
          <Button
            label={t('h02.actionRelatedMetric')}
            testID="action-related-metric"
            accessibilityLabel={t('h02.actionRelatedMetric')}
            onPress={() => navigation.navigate('S-05')}
          />
          <Button
            label={t('h02.actionAssistantExplanation')}
            testID="action-assistant-explanation"
            accessibilityLabel={t('h02.actionAssistantExplanation')}
            onPress={() => navigation.navigate('AI-02')}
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
  warning: {
    borderWidth: borderWidths.hairline,
    borderColor: colors.hairline,
    borderRadius: radii.tile,
    padding: spacing.rowPaddingHorizontal,
  },
  card: {
    gap: spacing.rowGap,
    borderWidth: borderWidths.hairline,
    borderColor: colors.hairline,
    borderRadius: radii.tile,
    padding: spacing.rowPaddingHorizontal,
  },
})
