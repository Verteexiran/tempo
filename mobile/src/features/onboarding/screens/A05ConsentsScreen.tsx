import React from 'react'
import { StyleSheet, View } from 'react-native'

import { Button } from '@/components/Button'
import { Screen } from '@/components/Screen'
import { Text } from '@/components/Text'
import { useAppNavigation } from '@/app/navigation/useNavigation'
import { A05ConsentChoices } from '@/features/onboarding/components/A05ConsentChoices'
import { useA05ConsentForm } from '@/features/onboarding/hooks/useA05ConsentForm'
import { useA05ConsentState, useSaveA05Consents } from '@/features/onboarding/hooks/useA05Consents'
import { t } from '@/i18n'
import { spacing } from '@/theme/tokens'

export function A05ConsentsScreen() {
  const consentQuery = useA05ConsentState()
  const saveConsents = useSaveA05Consents()
  const navigate = useAppNavigation().navigate
  const form = useA05ConsentForm(consentQuery.data)

  const handleSave = () => {
    const payload = form.createPayload()
    if (!payload) return
    saveConsents.mutate(payload, { onSuccess: () => void navigate('A-06') })
  }

  return (
    <Screen testID="A-05" scroll>
      <View style={styles.content}>
        <View style={styles.introduction}>
          <Text variant="h2" color="white">
            {t('a05.title')}
          </Text>
          <Text variant="caption" color="muted">
            {t('a05.subtitle')}
          </Text>
          <Text variant="body" color="subtle">
            {t('a05.explanation')}
          </Text>
        </View>
        {consentQuery.isPending ? (
          <Text variant="body" color="subtle">
            {t('common.loading')}
          </Text>
        ) : null}
        {consentQuery.isError ? (
          <View style={styles.errorBlock}>
            <Text variant="caption" color="danger">
              {t('a05.consentLoadError')}
            </Text>
            <Button
              variant="secondary"
              label={t('common.retry')}
              testID="retry-consents-load"
              accessibilityLabel={t('common.retry')}
              onPress={() => void consentQuery.refetch()}
            />
          </View>
        ) : null}
        {consentQuery.data ? (
          <>
            <A05ConsentChoices
              selections={form.selections}
              onChange={form.updateSelection}
              disabled={saveConsents.isPending}
              termsRequiredError={form.termsRequiredError}
            />
            {form.versionsUnavailable ? (
              <View style={styles.errorBlock}>
                <Text variant="caption" color="danger">
                  {t('a05.consentVersionsUnavailable')}
                </Text>
                <Button
                  variant="secondary"
                  label={t('common.retry')}
                  testID="retry-consents-load"
                  accessibilityLabel={t('common.retry')}
                  onPress={() => void consentQuery.refetch()}
                />
              </View>
            ) : null}
            {saveConsents.isError ? (
              <View style={styles.errorBlock}>
                <Text variant="caption" color="danger">
                  {t('a05.consentSaveError')}
                </Text>
                <Button
                  variant="secondary"
                  label={t('common.retry')}
                  testID="retry-save-consents"
                  accessibilityLabel={t('common.retry')}
                  onPress={handleSave}
                />
              </View>
            ) : null}
            <Button
              label={t('a05.saveAndContinue')}
              testID="save-consents"
              accessibilityLabel={t('a05.saveAndContinue')}
              onPress={handleSave}
              disabled={saveConsents.isPending}
              loading={saveConsents.isPending}
            />
            <Button
              variant="link"
              label={t('a05.viewFullTerms')}
              testID="full-terms"
              accessibilityLabel={t('a05.viewFullTerms')}
              onPress={() => void navigate('P-13')}
            />
          </>
        ) : null}
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: { flex: 1, gap: spacing.sectionGap },
  introduction: { gap: spacing.controlGap },
  errorBlock: { gap: spacing.controlGap },
})
