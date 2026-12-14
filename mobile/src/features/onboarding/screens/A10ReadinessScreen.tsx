// TEMPO: A-10 Initial Data Readiness Check Screen.
// Read-only source / permission / quality indicators driven by authoritative services.
// Missing is not zero; stale is not fresh. No score is claimed before validation.
import React, { useCallback, useEffect } from 'react'
import { StyleSheet, View } from 'react-native'

import { Button } from '@/components/Button'
import { Checkbox } from '@/components/Checkbox'
import { InsufficientDataNotice } from '@/components/InsufficientDataNotice'
import { Screen } from '@/components/Screen'
import { Text } from '@/components/Text'
import { useAppNavigation } from '@/app/navigation/useNavigation'
import { useA10Readiness, type LabelKey } from '@/features/onboarding/hooks/useA10Readiness'
import { t } from '@/i18n'
import { colors, borderWidths, radii, spacing } from '@/theme/tokens'

type Indicator = {
  testID: string
  labelKey: LabelKey
  value: { ok: boolean; label: string } | null
}

export function A10ReadinessScreen() {
  const navigation = useAppNavigation()
  const { status, error, source, permission, quality, ready, runCheck } = useA10Readiness()

  useEffect(() => {
    void runCheck()
  }, [runCheck])

  const indicators: readonly Indicator[] = [
    {
      testID: 'checkSource',
      labelKey: 'a10.sourceLabel',
      value: source,
    },
    {
      testID: 'checkPermission',
      labelKey: 'a10.permissionLabel',
      value: permission,
    },
    {
      testID: 'checkQuality',
      labelKey: 'a10.qualityLabel',
      value: quality,
    },
  ]

  const handleCheckAgain = useCallback(() => {
    void runCheck()
  }, [runCheck])

  const handleContinueInsufficient = useCallback(() => {
    navigation.navigate('A-11')
  }, [navigation])

  const isEvaluating = status === 'pending'
  const hasFailed = status === 'failed'
  const isReady = ready === true

  return (
    <Screen testID="A-10" scroll>
      <View style={styles.content}>
        <Text variant="h2" color="white">
          {t('a10.title')}
        </Text>
        <Text variant="caption" color="muted">
          {t('a10.subtitle')}
        </Text>

        {isEvaluating ? (
          <Text variant="body" color="muted" testID="a10-checking">
            {t('a10.checking')}
          </Text>
        ) : null}

        {hasFailed && error && (
          <Text variant="caption" color="danger" testID="a10-error">
            {error}
          </Text>
        )}

        <View style={styles.card}>
          {indicators.map((indicator) => {
            const value = indicator.value
            const ok = Boolean(value?.ok)
            return (
              <View key={indicator.testID} style={styles.indicatorRow}>
                <Checkbox
                  checked={ok}
                  disabled
                  testID={indicator.testID}
                  accessibilityLabel={t(indicator.labelKey)}
                />
                <View style={styles.indicatorText}>
                  <Text variant="caption" color="muted" testID={`${indicator.testID}-label`}>
                    {t(indicator.labelKey)})
                  </Text>
                  <Text
                    variant="caption"
                    color={ok ? 'mint' : 'subtle'}
                    testID={`${indicator.testID}-value`}>
                    {value?.label ?? t('status.idle')}
                  </Text>
                </View>
              </View>
            )
          })}
        </View>

        {hasFailed && (
          <Button
            label={t('common.retry')}
            testID="retry-check-initial-data"
            accessibilityLabel={t('common.retry')}
            variant="secondary"
            onPress={handleCheckAgain}
            disabled={isEvaluating}
          />
        )}

        {!isEvaluating && !hasFailed && !isReady && (
          <InsufficientDataNotice
            title={t('a10.noScoreTitle')}
            body={t('a10.noScoreBody')}
            testID="no-score-notice"
          />
        )}

        {isReady && (
          <View style={styles.notice}>
            <Text variant="caption" color="mint" testID="a10-ready-title">
              {t('a10.readyTitle')}
            </Text>
            <Text variant="caption" color="muted" testID="a10-ready-body">
              {t('a10.readyBody')}
            </Text>
          </View>
        )}

        <View style={styles.actions}>
          <Button
            label={t('a10.checkAgain')}
            testID="check-initial-data"
            accessibilityLabel={t('a10.checkAgain')}
            onPress={handleCheckAgain}
            disabled={isEvaluating || hasFailed}
            loading={isEvaluating}
          />
          <Button
            variant="link"
            label={t('a10.continueInsufficient')}
            testID="continue-insufficient"
            accessibilityLabel={t('a10.continueInsufficient')}
            onPress={handleContinueInsufficient}
            disabled={isEvaluating}
          />
        </View>
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: { flex: 1, gap: spacing.sectionGap },
  card: {
    borderWidth: borderWidths.hairline,
    borderColor: colors.hairline,
    borderRadius: radii.tile,
    padding: spacing.rowPaddingHorizontal,
    gap: spacing.rowGap,
  },
  indicatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  indicatorText: { gap: 2 },
  notice: {
    gap: 4,
    alignItems: 'center',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.controlGap,
  },
})
