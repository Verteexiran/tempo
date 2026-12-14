import React, { useCallback, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { Button } from '@/components/Button'
import { Screen } from '@/components/Screen'
import { Text } from '@/components/Text'
import { useAppNavigation } from '@/app/navigation/useNavigation'
import { t } from '@/i18n'
import { completeOnboarding } from '@/services/api/services/onboarding'
import { colors, radii, spacing } from '@/theme/tokens'

export function A11OnboardingCompleteScreen() {
  const navigation = useAppNavigation()
  const navigate = navigation.navigate

  const [status, setStatus] = useState<'idle' | 'pending' | 'succeeded' | 'failed'>('idle')
  const [localError, setLocalError] = useState<string | null>(null)

  const handleGoToDashboard = useCallback(async () => {
    setStatus('pending')
    setLocalError(null)

    try {
      const response = await completeOnboarding()
      if (response.state !== 'completed') throw new Error(t('a11.failure'))
      setStatus('succeeded')
      void navigation.navigate('H-00')
    } catch {
      setStatus('failed')
      setLocalError(t('errors.generic'))
    }
  }, [navigation])

  return (
    <Screen testID="A-11" scroll>
      <View style={styles.content}>
        <View style={styles.section}>
          <Text variant="h2" color="white">
            {t('a11.title')}
          </Text>
          <Text variant="caption" color="muted">
            {t('a11.subtitle')}
          </Text>
        </View>

        <View style={styles.field}>
          <Text variant="caption" color="muted" testID="phone-label">
            {t('a11.phoneLabel')}
          </Text>
          <Text variant="rowName" color="white" testID="phone-value">
            {t('a11.notSet')}
          </Text>
        </View>

        <View style={styles.field}>
          <Text variant="caption" color="muted" testID="displayName-label">
            {t('a11.displayNameLabel')}
          </Text>
          <Text variant="rowName" color="white" testID="displayName-value">
            {t('a11.notSet')}
          </Text>
        </View>

        <View style={styles.field}>
          <Text variant="caption" color="muted" testID="deviceState-label">
            {t('a11.deviceStateLabel')}
          </Text>
          <Text variant="rowName" color="white" testID="deviceState-value">
            {t('a11.notSet')}
          </Text>
        </View>

        <View style={styles.field}>
          <Text variant="caption" color="muted" testID="aiPermission-label">
            {t('a11.aiPermissionLabel')}
          </Text>
          <Text variant="rowName" color="white" testID="aiPermission-value">
            {t('a11.notSet')}
          </Text>
        </View>
      </View>

      {status === 'pending' && (
        <Text variant="body" color="muted" testID="status-pending">
          {t('common.loading')}
        </Text>
      )}

      {status === 'failed' && localError && (
        <View style={styles.errorBlock}>
          <Text variant="caption" color="danger" testID="error-message">
            {localError}
          </Text>
          <Button
            variant="secondary"
            label={t('common.retry')}
            testID="retry-button"
            onPress={handleGoToDashboard}
          />
        </View>
      )}

      {status === 'succeeded' && (
        <View style={styles.successBlock}>
          <Text variant="caption" color="mint" testID="success-message">
            {t('a11.success')}
          </Text>
        </View>
      )}

      {status === 'idle' && (
        <View style={styles.actions}>
          <Button
            variant="primary"
            label={t('a11.goToDashboard')}
            testID="go-to-dashboard"
            onPress={handleGoToDashboard}
          />
        </View>
      )}
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    gap: spacing.sectionGap,
    padding: spacing.controlGap,
  },
  section: { gap: spacing.controlGap, marginBottom: spacing.controlGap },
  field: { gap: spacing.controlGap },
  errorBlock: {
    gap: spacing.controlGap,
    marginTop: spacing.controlGap,
  },
  successBlock: {
    gap: spacing.controlGap,
    marginTop: spacing.controlGap,
    padding: spacing.controlGap,
    backgroundColor: colors.surface,
    borderRadius: radii.tile,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: spacing.controlGap,
  },
})
