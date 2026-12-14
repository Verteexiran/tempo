import React from 'react'
import { View } from 'react-native'

import { Screen } from '@/components/Screen'
import { Text } from '@/components/Text'
import { Button } from '@/components/Button'
import { useAuthGuard } from '@/app/navigation/authGuard'
import { useAuthIntentStore } from '@/features/auth/store/authIntentStore'
import { useAppNavigation } from '@/app/navigation/useNavigation'
import { t } from '@/i18n'
import { spacing } from '@/theme/tokens'

export function A00SplashScreen() {
  const { checking } = useAuthGuard()
  const setIntent = useAuthIntentStore((state) => state.setIntent)
  const navigate = useAppNavigation().navigate

  const onStartSignup = () => {
    setIntent('signup')
    void navigate('A-01')
  }

  const onStartLogin = () => {
    setIntent('login')
    void navigate('A-03')
  }

  return (
    <Screen testID="A-00" scroll>
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          gap: spacing.sectionGap,
        }}>
        <Text variant="h1" color="mint">
          {t('a00.title')}
        </Text>
        <Text variant="caption" color="muted">
          {t('a00.subtitle')}
        </Text>
        {checking ? (
          <Text variant="body" color="subtle">
            {t('a00.sessionChecking')}
          </Text>
        ) : (
          <>
            <Button
              variant="primary"
              label={t('a00.startSignup')}
              testID="start-signup"
              accessibilityLabel={t('a00.startSignup')}
              onPress={onStartSignup}
            />
            <Button
              variant="secondary"
              label={t('a00.startLogin')}
              testID="start-login"
              accessibilityLabel={t('a00.startLogin')}
              onPress={onStartLogin}
            />
          </>
        )}
      </View>
    </Screen>
  )
}
