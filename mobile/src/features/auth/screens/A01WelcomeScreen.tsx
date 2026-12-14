import React from 'react'
import { View } from 'react-native'

import { Screen } from '@/components/Screen'
import { Text } from '@/components/Text'
import { Button } from '@/components/Button'
import { Row } from '@/components/Row'
import { useAuthIntentStore } from '@/features/auth/store/authIntentStore'
import { useAppNavigation } from '@/app/navigation/useNavigation'
import { t } from '@/i18n'
import { spacing } from '@/theme/tokens'

export function A01WelcomeScreen() {
  const setIntent = useAuthIntentStore((state) => state.setIntent)
  const navigate = useAppNavigation().navigate

  const onBeginOnboarding = () => {
    setIntent('signup')
    void navigate('A-02')
  }

  const onStartLogin = () => {
    setIntent('login')
    void navigate('A-03')
  }

  const onPrivacyTerms = () => {
    void navigate('P-13')
  }

  return (
    <Screen testID="A-01" scroll>
      <View style={{ flex: 1, gap: spacing.sectionGap }}>
        <Text variant="h1" color="mint">
          {t('a01.title')}
        </Text>
        <Text variant="caption" color="muted">
          {t('a01.subtitle')}
        </Text>
        <Text variant="body" color="white">
          {t('a01.valueProposition')}
        </Text>
        <View style={{ gap: spacing.controlGap }}>
          <Text variant="caption" color="subtle">
            • {t('a01.qualityIntelligent')}
          </Text>
          <Text variant="caption" color="subtle">
            • {t('a01.qualityPersonal')}
          </Text>
          <Text variant="caption" color="subtle">
            • {t('a01.qualityPrivate')}
          </Text>
        </View>
        <Button
          variant="primary"
          label={t('a01.beginOnboarding')}
          testID="begin-onboarding"
          accessibilityLabel={t('a01.beginOnboarding')}
          onPress={onBeginOnboarding}
        />
        <Button
          variant="secondary"
          label={t('a01.startLogin')}
          testID="start-login"
          accessibilityLabel={t('a01.startLogin')}
          onPress={onStartLogin}
        />
        <Row
          testID="privacy-terms"
          accessibilityLabel={t('a01.privacyTerms')}
          name={t('a01.privacyTerms')}
          onPress={onPrivacyTerms}
        />
      </View>
    </Screen>
  )
}
