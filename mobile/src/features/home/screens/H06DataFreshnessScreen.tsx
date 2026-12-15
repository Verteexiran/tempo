import React from 'react'
import { StyleSheet, View } from 'react-native'

import type { ScreenId } from '@/app/navigation/generated/screens'

import { Button } from '@/components/Button'
import { Row } from '@/components/Row'
import { Screen } from '@/components/Screen'
import { Text } from '@/components/Text'
import { useAppNavigation } from '@/app/navigation/useNavigation'
import { t } from '@/i18n'
import { spacing } from '@/theme/tokens'

const destinations = {
  privacy: 'P-04',
  device: 'DVC-04',
  permissions: 'P-05',
  syncHistory: 'DVC-05',
} satisfies Record<string, ScreenId>

export function H06DataFreshnessScreen() {
  const navigation = useAppNavigation()
  const openSyncHistory = () => navigation.navigate(destinations.syncHistory)

  return (
    <Screen testID="H-06" scroll>
      <View style={styles.content}>
        <Text variant="h2" color="white">
          {t('home.dataFreshnessTitle')}
        </Text>

        <View style={styles.section}>
          <Row
            name={t('home.networkState')}
            desc={t('home.networkStatusUnknown')}
            testID="navigate-P-04"
            accessibilityLabel={`${t('home.networkState')}${t('common.separator')}${t('home.networkStatusUnknown')}`}
            onPress={() => navigation.navigate(destinations.privacy)}
          />
          <Row
            name={t('home.sourceDeviceStatus')}
            desc={t('home.deviceStatusUnknown')}
            testID="navigate-DVC-04"
            accessibilityLabel={`${t('home.sourceDeviceStatus')}${t('common.separator')}${t('home.deviceStatusUnknown')}`}
            onPress={() => navigation.navigate(destinations.device)}
          />
          <Row
            name={t('home.osPermissionStatus')}
            desc={t('home.osPermissionUnknown')}
            testID="navigate-P-05"
            accessibilityLabel={`${t('home.osPermissionStatus')}${t('common.separator')}${t('home.osPermissionUnknown')}`}
            onPress={() => navigation.navigate(destinations.permissions)}
          />
        </View>

        <View style={styles.lastSyncSection} testID="last-sync-section">
          <Text variant="caption" color="muted">
            {t('home.lastSync')}
          </Text>
          <Text variant="body" color="white" testID="last-sync-time">
            {t('home.lastSyncUnknown')}
          </Text>
        </View>

        <View style={styles.syncActions} testID="sync-actions">
          <Text variant="caption" color="muted">
            {t('home.syncHistory')}
          </Text>
          <Button
            variant="link"
            label={t('home.viewSyncHistory')}
            testID="sync-history-link"
            accessibilityLabel={t('home.viewSyncHistory')}
            onPress={openSyncHistory}
          />
          <Text variant="caption" color="muted">
            {t('home.syncUnavailableHint')}
          </Text>
          <Button
            variant="primary"
            label={t('home.syncNowUnavailable')}
            testID="sync-now"
            accessibilityLabel={t('home.syncNowUnavailable')}
            disabled
          />
        </View>
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: { flex: 1, gap: spacing.sectionGap },
  section: { gap: spacing.controlGap },
  lastSyncSection: { gap: spacing.controlGap },
  syncActions: { gap: spacing.controlGap },
})
