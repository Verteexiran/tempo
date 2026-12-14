import React from 'react'
import { StyleSheet, View } from 'react-native'

import type { ConsentSelections } from '@/features/onboarding/hooks/useA05ConsentForm'
import type { ConsentType } from '@/services/api/services/consents'

import { Card } from '@/components/Card'
import { Checkbox } from '@/components/Checkbox'
import { Text } from '@/components/Text'
import { Toggle } from '@/components/Toggle'
import { t } from '@/i18n'
import { sizes, spacing } from '@/theme/tokens'
import { optionalConsents } from '@/features/onboarding/hooks/useA05ConsentForm'

interface A05ConsentChoicesProps {
  selections: ConsentSelections
  onChange: (type: ConsentType, value: boolean) => void
  disabled: boolean
  termsRequiredError: boolean
}

export function A05ConsentChoices({
  selections,
  onChange,
  disabled,
  termsRequiredError,
}: A05ConsentChoicesProps) {
  return (
    <View style={styles.content}>
      <Card>
        <View style={styles.cardContent}>
          <Text variant="rowName" color="white">
            {t('a05.accountTermsTitle')}
          </Text>
          <Text variant="caption" color="muted">
            {t('a05.accountTermsPurpose')}
          </Text>
          <View style={styles.consentRow}>
            <Checkbox
              checked={selections.account_terms}
              onChange={(value) => onChange('account_terms', value)}
              disabled={disabled}
              accessibilityLabel={t('a05.accountTermsTitle')}
              testID="consent-account-terms"
              style={styles.touchTarget}
            />
            <Text variant="note" color="amber">
              {t('a05.required')}
            </Text>
          </View>
          {termsRequiredError ? (
            <Text variant="caption" color="danger">
              {t('a05.requiredTermsError')}
            </Text>
          ) : null}
        </View>
      </Card>

      <View style={styles.section}>
        <Text variant="h2" color="white">
          {t('a05.optional')}
        </Text>
        {optionalConsents.map((consent) => (
          <Card key={consent.type}>
            <View style={styles.cardContent}>
              <View style={styles.consentRow}>
                <Toggle
                  value={selections[consent.type]}
                  onValueChange={(value) => onChange(consent.type, value)}
                  disabled={disabled}
                  label={t(consent.title)}
                  accessibilityLabel={t(consent.title)}
                  testID={`consent-${consent.type}`}
                  style={styles.touchTarget}
                />
                <Text variant="note" color="subtle">
                  {t('a05.optional')}
                </Text>
              </View>
              <Text variant="caption" color="muted">
                {t(consent.description)}
              </Text>
            </View>
          </Card>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  content: { gap: spacing.sectionGap },
  section: { gap: spacing.controlGap },
  cardContent: { gap: spacing.controlGap },
  consentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.controlGap,
  },
  touchTarget: { minHeight: sizes.buttonMinHeight },
})
