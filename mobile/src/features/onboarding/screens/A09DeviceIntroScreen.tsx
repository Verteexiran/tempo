// TEMPO: A-09 Device Connection Introduction Screen.
// Static intro: sources, connect options, continue without device. Never implies a device is connected.
import React, { useCallback, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Phone, Watch, Plus, ChevronRight } from 'lucide-react-native'

import { Button } from '@/components/Button'
import { Icon } from '@/components/Icon'
import { Row } from '@/components/Row'
import { Screen } from '@/components/Screen'
import { Text } from '@/components/Text'
import { useAppNavigation } from '@/app/navigation/useNavigation'
import { advanceOnboarding } from '@/services/api/services/onboarding'
import { t } from '@/i18n'
import { spacing, sizes } from '@/theme/tokens'

type SourceRow = {
  labelKey: 'a09.phonePlatformLabel' | 'a09.wearableLabel' | 'a09.addDevice'
  descKey?: 'a09.phonePlatformDesc' | 'a09.wearableDesc'
  icon: React.ComponentType<{ size?: number; color?: string }>
  testID: string
  destination: 'DVC-01' | 'DVC-03'
}

const sourceRows: readonly SourceRow[] = [
  {
    labelKey: 'a09.phonePlatformLabel',
    descKey: 'a09.phonePlatformDesc',
    icon: Phone,
    testID: 'dvc-03-row',
    destination: 'DVC-03',
  },
  {
    labelKey: 'a09.wearableLabel',
    descKey: 'a09.wearableDesc',
    icon: Watch,
    testID: 'dvc-01-wearable-row',
    destination: 'DVC-01',
  },
  {
    labelKey: 'a09.addDevice',
    icon: Plus,
    testID: 'dvc-01-add-row',
    destination: 'DVC-01',
  },
]

export function A09DeviceIntroScreen() {
  const navigation = useAppNavigation()
  const [status, setStatus] = useState<'idle' | 'pending' | 'succeeded' | 'failed'>('idle')
  const [localError, setLocalError] = useState<string | null>(null)

  const handleSourceRow = useCallback(
    (destination: 'DVC-01' | 'DVC-03') => {
      // Never imply a device is connected: this only opens device/platform setup.
      navigation.navigate(destination)
    },
    [navigation],
  )

  const handleContinueWithoutDevice = useCallback(async () => {
    setLocalError(null)
    setStatus('pending')
    try {
      await advanceOnboarding('readiness')
      setStatus('succeeded')
      navigation.navigate('A-10')
    } catch (err: unknown) {
      setStatus('failed')
      setLocalError(t('a09.advanceError'))
    }
  }, [navigation])

  return (
    <Screen testID="A-09" scroll>
      <View style={styles.content}>
        <View style={styles.introduction}>
          <Icon icon={Phone} size={48} color="mint" />
          <Text variant="h2" color="white">
            {t('a09.title')}
          </Text>
          <Text variant="caption" color="muted">
            {t('a09.subtitle')}
          </Text>
          <Text variant="body" color="subtle">
            {t('a09.explanation')}
          </Text>
          <Text variant="caption" color="subtle" testID="a09-not-connected">
            {t('a09.notConnected')}
          </Text>
        </View>

        {sourceRows.map((row) => (
          <Row
            key={row.testID}
            name={t(row.labelKey)}
            desc={row.descKey ? t(row.descKey) : undefined}
            trailing={<Icon icon={ChevronRight} size={sizes.iconSize} color="subtle" />}
            testID={row.testID}
            accessibilityLabel={t(row.labelKey)}
            onPress={() => handleSourceRow(row.destination)}
          />
        ))}

        {status === 'pending' ? (
          <Text variant="body" color="muted" testID="a09-loading">
            {t('status.processing')}
          </Text>
        ) : null}

        {status === 'failed' && localError && (
          <Text variant="caption" color="danger" testID="a09-error">
            {localError}
          </Text>
        )}

        <View style={styles.actions}>
          <Button
            variant="link"
            label={t('a09.continueWithoutDevice')}
            testID="continue-without-device"
            accessibilityLabel={t('a09.continueWithoutDevice')}
            onPress={handleContinueWithoutDevice}
            disabled={status === 'pending'}
            loading={status === 'pending'}
          />
        </View>
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: { flex: 1, gap: spacing.sectionGap },
  introduction: {
    gap: spacing.controlGap,
    alignItems: 'center',
  },
  actions: {
    marginTop: spacing.controlGap,
  },
})
