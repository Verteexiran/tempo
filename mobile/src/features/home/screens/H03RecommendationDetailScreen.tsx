import React from 'react'
import { StyleSheet, View } from 'react-native'

import { Button } from '@/components/Button'
import { Row } from '@/components/Row'
import { Screen } from '@/components/Screen'
import { Text } from '@/components/Text'
import { useAppNavigation } from '@/app/navigation/useNavigation'
import { t } from '@/i18n'
import { borderWidths, colors, radii, spacing } from '@/theme/tokens'

export function H03RecommendationDetailScreen() {
  const navigation = useAppNavigation()

  return (
    <Screen testID="H-03" scroll>
      <View style={styles.content}>
        <View style={styles.heading}>
          <Text variant="h2" color="white">
            {t('h03.title')}
          </Text>
          <Text variant="caption" color="muted">
            {t('h03.subtitle')}
          </Text>
        </View>

        <View style={styles.card} testID="recommendation-card">
          <Text variant="caption" color="muted">
            {t('h03.recommendationStatus')}
          </Text>
          <Text variant="body" color="white" testID="recommendation-unavailable">
            {t('h03.recommendationUnavailable')}
          </Text>
        </View>

        <View style={styles.actions}>
          <Text variant="caption" color="muted" testID="actions-unavailable-hint">
            {t('h03.actionsUnavailableHint')}
          </Text>
          <Button
            label={t('h03.actionDone')}
            testID="recommend-done"
            accessibilityLabel={t('h03.actionDone')}
            variant="primary"
            disabled
            onPress={() => undefined}
          />
          <Button
            label={t('h03.actionLater')}
            testID="recommend-later"
            accessibilityLabel={t('h03.actionLater')}
            variant="secondary"
            disabled
            onPress={() => undefined}
          />
          <Button
            label={t('h03.actionDismiss')}
            testID="recommend-dismiss"
            accessibilityLabel={t('h03.actionDismiss')}
            variant="secondary"
            disabled
            onPress={() => undefined}
          />
        </View>

        <Row
          name={t('h03.actionReminderSettings')}
          desc={t('h03.reminderSettingsLink')}
          testID="navigate-AI-06"
          accessibilityLabel={`${t('h03.actionReminderSettings')}${t('common.separator')}${t('h03.reminderSettingsLink')}`}
          onPress={() => navigation.navigate('AI-06')}
        />
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: { flex: 1, gap: spacing.sectionGap },
  heading: { gap: spacing.controlGap },
  actions: { gap: spacing.controlGap },
  card: {
    gap: spacing.rowGap,
    borderWidth: borderWidths.hairline,
    borderColor: colors.hairline,
    borderRadius: radii.tile,
    padding: spacing.rowPaddingHorizontal,
  },
})
