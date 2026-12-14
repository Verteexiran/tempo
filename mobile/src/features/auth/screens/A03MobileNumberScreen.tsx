import React from 'react'
import { View } from 'react-native'
import { z } from 'zod'

import { Screen } from '@/components/Screen'
import { Text } from '@/components/Text'
import { Button } from '@/components/Button'
import { FormPhoneField } from '@/components/form'
import { useZodForm, useFormSubmit } from '@/components/form'
import { normalizeIranianMobile } from '@/utils/validators'
import { useRequestOtp } from '@/features/auth/hooks/useAuth'
import { useAuthIntentStore } from '@/features/auth/store/authIntentStore'
import { useAppNavigation } from '@/app/navigation/useNavigation'
import { t } from '@/i18n'
import { spacing } from '@/theme/tokens'

export function A03MobileNumberScreen() {
  const form = useZodForm(z.object({ phone: z.string() }), { phone: '' })
  const requestOtp = useRequestOtp()
  const navigate = useAppNavigation().navigate
  const setPhone = useAuthIntentStore((state) => state.setPhone)
  const setCooldown = useAuthIntentStore((state) => state.setCooldown)
  const intent = useAuthIntentStore((state) => state.intent)

  const { onSubmit, status, failure, reset } = useFormSubmit(form, async (values) => {
    const normalized = normalizeIranianMobile(values.phone)
    if (!normalized) {
      throw new Error(t('a03.errorInvalid'))
    }
    const resolvedIntent = intent ?? 'signup'
    const result = await requestOtp.mutateAsync({ phone: normalized, intent: resolvedIntent })
    setPhone(normalized)
    setCooldown(
      Date.now() + result.cooldown_seconds * 1000,
      Date.now() + result.expires_in_seconds * 1000,
    )
    void navigate('A-04')
  })

  const cooldownSeconds = failure?.retryAfterSeconds ?? 0
  const isCooldown = status === 'retryable' && cooldownSeconds > 0
  const isNetworkFailure = status === 'retryable' && cooldownSeconds === 0 && !!failure

  const onBack = () => {
    void navigate('A-01')
  }

  const onRetry = () => {
    reset()
  }

  return (
    <Screen testID="A-03" scroll>
      <View style={{ flex: 1, gap: spacing.sectionGap }}>
        <Text variant="h2" color="white">
          {t('a03.title')}
        </Text>
        <Text variant="caption" color="muted">
          {t('a03.subtitle')}
        </Text>
        <Text variant="caption" color="subtle">
          {t('a03.privacyText')}
        </Text>
        <FormPhoneField
          control={form.control}
          name="phone"
          label={t('a03.phoneLabel')}
          hint={t('a03.phonePlaceholder')}
          testID="phone"
        />
        {isCooldown ? (
          <Text variant="caption" color="amber">
            {t('a04.resendDisabledCountdown', { seconds: cooldownSeconds })}
          </Text>
        ) : isNetworkFailure ? (
          <View style={{ gap: spacing.controlGap }}>
            <Text variant="caption" color="danger">
              {t('errors.network')}
            </Text>
            <Button
              variant="secondary"
              label={t('common.retry')}
              testID="retry"
              accessibilityLabel={t('common.retry')}
              onPress={onRetry}
            />
          </View>
        ) : failure ? (
          <Text variant="caption" color="danger">
            {failure.message}
          </Text>
        ) : null}
        <Button
          variant="primary"
          label={t('a03.sendOtp')}
          testID="send-otp"
          accessibilityLabel={t('a03.sendOtp')}
          onPress={onSubmit}
          disabled={status === 'pending' || status === 'processing' || isCooldown}
        />
        <Button
          variant="link"
          label={t('common.back')}
          testID="back"
          accessibilityLabel={t('common.back')}
          onPress={onBack}
        />
      </View>
    </Screen>
  )
}
