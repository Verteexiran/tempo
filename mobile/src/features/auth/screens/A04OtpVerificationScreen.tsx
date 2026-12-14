import React from 'react'
import { View } from 'react-native'
import { CommonActions, useNavigation as useReactNavigation } from '@react-navigation/native'

import type { NavigationProp, ParamListBase } from '@react-navigation/native'

import { Screen } from '@/components/Screen'
import { Text } from '@/components/Text'
import { Button } from '@/components/Button'
import { OtpInput } from '@/components/OtpInput'
import { useAsyncAction } from '@/utils/useAsyncAction'
import { useCooldownUntil } from '@/features/auth/hooks/useCooldownUntil'
import { useVerifyOtp, useRequestOtp } from '@/features/auth/hooks/useAuth'
import { fetchOnboardingState } from '@/features/auth/hooks/useAuth'
import { firstRouteForOnboardingState } from '@/app/navigation/authGuard'
import { useAuthIntentStore } from '@/features/auth/store/authIntentStore'
import { useSessionStore } from '@/features/auth/store/sessionStore'
import { normalizeOtp, toE164 } from '@/utils/validators'
import { maskIranianMobile } from '@/i18n/formatters'
import { isDevMode } from '@/features/auth/utils/devMode'
import { t } from '@/i18n'
import { spacing } from '@/theme/tokens'

export function A04OtpVerificationScreen() {
  const [code, setCode] = React.useState('')
  const phone = useAuthIntentStore((state) => state.phone)
  const intent = useAuthIntentStore((state) => state.intent)
  const otpCooldownUntil = useAuthIntentStore((state) => state.otpCooldownUntil)
  const signIn = useSessionStore((state) => state.signIn)
  const navigation = useReactNavigation<NavigationProp<ParamListBase>>()

  const verifyOtp = useVerifyOtp()
  const requestOtp = useRequestOtp()

  const verifyAction = useAsyncAction(async (_signal, values: { phone: string; code: string }) => {
    return verifyOtp.mutateAsync(values)
  })

  const resendAction = useAsyncAction(
    async (_signal, values: { phone: string; intent: 'signup' | 'login' }) => {
      return requestOtp.mutateAsync(values)
    },
  )

  const { remainingSeconds, active: cooldownActive } = useCooldownUntil(otpCooldownUntil ?? 0)

  const displayPhone = phone ? maskIranianMobile(toE164(phone) ?? phone) : ''

  const onVerify = async () => {
    const normalized = normalizeOtp(code)
    if (!normalized) return
    const resolvedPhone = phone
    if (!resolvedPhone) return
    const result = await verifyAction.run({ phone: resolvedPhone, code: normalized })
    if (!result) return // failure already recorded by useAsyncAction
    await signIn(result.access_token, result.refresh_token)
    const { state } = await fetchOnboardingState()
    const route = firstRouteForOnboardingState(state)
    void navigation.dispatch(CommonActions.navigate({ name: route as string }))
  }

  const onResend = async () => {
    const resolvedPhone = phone
    const resolvedIntent = intent ?? 'signup'
    if (!resolvedPhone || cooldownActive) return
    const result = await resendAction.run({ phone: resolvedPhone, intent: resolvedIntent })
    if (result) {
      useAuthIntentStore
        .getState()
        .setCooldown(
          Date.now() + result.cooldown_seconds * 1000,
          Date.now() + result.expires_in_seconds * 1000,
        )
    }
  }

  const onChangeNumber = () => {
    void navigation.dispatch(CommonActions.navigate({ name: 'A-03' }))
  }

  const verifyDisabled = verifyAction.isBusy || code.length !== 6 || !phone
  const resendDisabled = resendAction.isBusy || cooldownActive

  return (
    <Screen testID="A-04" scroll>
      <View style={{ flex: 1, gap: spacing.sectionGap }}>
        <Text variant="h2" color="white">
          {t('a04.title')}
        </Text>
        <Text variant="caption" color="muted">
          {t('a04.subtitle')}
        </Text>
        <Text variant="body" color="white">
          {t('a04.instruction', { phone: displayPhone })}
        </Text>
        <OtpInput
          value={code}
          onChange={setCode}
          testID="otp"
          cellTestIds={[
            'otpDigit1',
            'otpDigit2',
            'otpDigit3',
            'otpDigit4',
            'otpDigit5',
            'otpDigit6',
          ]}
          error={verifyAction.failure ? t('a04.errorWrongCode') : undefined}
        />
        {verifyAction.failure ? (
          <Text variant="caption" color="danger">
            {t('a04.attemptsMessage')}
          </Text>
        ) : null}
        <Button
          variant="primary"
          label={t('a04.verifyOtp')}
          testID="verify-otp"
          accessibilityLabel={t('a04.verifyOtp')}
          onPress={onVerify}
          disabled={verifyDisabled}
          loading={verifyAction.isBusy}
        />
        <Button
          variant="secondary"
          label={t('a04.resendOtp')}
          testID="resend-otp"
          accessibilityLabel={t('a04.resendOtp')}
          onPress={onResend}
          disabled={resendDisabled}
        />
        {cooldownActive ? (
          <Text variant="caption" color="amber">
            {t('a04.resendDisabledCountdown', { seconds: remainingSeconds })}
          </Text>
        ) : null}
        <Button
          variant="link"
          label={t('a04.changeNumber')}
          testID="change-number"
          accessibilityLabel={t('a04.changeNumber')}
          onPress={onChangeNumber}
        />
        {isDevMode() ? (
          <Text variant="note" color="subtle">
            {t('a04.devTestOnlyHint')}
          </Text>
        ) : null}
      </View>
    </Screen>
  )
}
