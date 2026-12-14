// TEMPO: A-08 Permissions Primer Screen.
import React, { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { Screen } from '@/components/Screen'
import { Button } from '@/components/Button'
import { Text } from '@/components/Text'
import { Toggle } from '@/components/Toggle'
import { useAppNavigation } from '@/app/navigation/useNavigation'
import { usePermissionsPrimer } from '@/features/onboarding/hooks/usePermissionsPrimer'
import { t } from '@/i18n'
import { spacing } from '@/theme/tokens'

type SelectionKind = 'notifications' | 'activity' | 'health' | 'location'

const kindConfig: Record<SelectionKind, { labelKey: string; testID: string }> = {
  notifications: { labelKey: 'a08.permNotificationsLabel', testID: 'permNotifications' },
  activity: { labelKey: 'a08.primerActivityLabel', testID: 'primerActivity' },
  health: { labelKey: 'a08.primerHealthLabel', testID: 'primerHealth' },
  location: { labelKey: 'a08.permLocationLabel', testID: 'permLocation' },
}

function labelFor(kind: SelectionKind): string {
  switch (kind) {
    case 'notifications':
      return t('a08.permNotificationsLabel')
    case 'activity':
      return t('a08.primerActivityLabel')
    case 'health':
      return t('a08.primerHealthLabel')
    case 'location':
      return t('a08.permLocationLabel')
  }
}

export function A08PermissionsPrimerScreen() {
  const navigation = useAppNavigation()
  const { selections, updateSelection, results, status, error, grantPrimer, skip } =
    usePermissionsPrimer()
  const [localError, setLocalError] = useState<string | null>(null)

  const handleGrant = async () => {
    setLocalError(null)
    const ok = await grantPrimer()
    if (ok) {
      navigation.navigate('A-09')
    }
  }

  const handleSkip = async () => {
    setLocalError(null)
    await skip()
    navigation.navigate('A-09')
  }

  const resultLabel = (kind: SelectionKind): string => {
    const result = results[kind]
    switch (result) {
      case 'granted':
        return t('a08.resultGranted')
      case 'denied':
        return t('a08.resultDenied')
      case 'blocked':
        return t('a08.resultBlocked')
      case 'unavailable':
      default:
        return t('a08.resultUnavailable')
    }
  }

  const toggleRow = (kind: SelectionKind) => {
    const config = kindConfig[kind]
    return (
      <View style={styles.field} key={kind}>
        <Text variant="caption" color="muted" testID={`${config.testID}-label`}>
          {labelFor(kind)}
        </Text>
        <Toggle
          testID={config.testID}
          value={selections[kind]}
          onValueChange={(value) => updateSelection(kind, value)}
          label={t('common.yes')}
          accessibilityLabel={t('common.yes')}
        />
        {results[kind] !== 'unavailable' && (
          <Text variant="caption" color="muted" testID={`${config.testID}-result`}>
            {resultLabel(kind)}
          </Text>
        )}
      </View>
    )
  }

  return (
    <Screen testID="A-08" scroll>
      <View style={styles.content}>
        <Text variant="caption" color="muted" testID="a08-title">
          {t('a08.title')}
        </Text>
        <Text variant="body" testID="a08-explanation">
          {t('a08.explanation')}
        </Text>
        <Text variant="caption" color="muted" testID="a08-os-note">
          {t('a08.osSeparateNote')}
        </Text>

        {toggleRow('notifications')}
        {toggleRow('activity')}
        {toggleRow('health')}
        {toggleRow('location')}

        {error && (
          <Text variant="caption" color="danger" testID="a08-error">
            {error}
          </Text>
        )}

        <View style={styles.actions}>
          <Button
            label={t('a08.grantPrimer')}
            testID="grant-primer"
            variant="primary"
            onPress={handleGrant}
            disabled={status === 'pending'}
            loading={status === 'pending'}
          />
          <Button
            variant="link"
            label={t('a08.continueLimitedAccess')}
            testID="continue-limited-access"
            accessibilityLabel={t('a08.continueLimitedAccess')}
            onPress={handleSkip}
            disabled={status === 'pending'}
          />
        </View>
        {localError && (
          <Text variant="caption" color="danger" testID="a08-local-error">
            {localError}
          </Text>
        )}
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: { flex: 1, gap: spacing.sectionGap },
  field: { gap: spacing.controlGap },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.controlGap,
  },
})
