// TEMPO: A-07 Health Baseline Screen
import React, { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { Screen } from '@/components/Screen'
import { Button } from '@/components/Button'
import { Text } from '@/components/Text'
import { TextField } from '@/components/TextField'
import { Toggle } from '@/components/Toggle'
import { useAppNavigation } from '@/app/navigation/useNavigation'
import { useMeasurementForm } from '@/features/onboarding/hooks/useMeasurementForm'
import { t } from '@/i18n'
import { spacing } from '@/theme/tokens'

export function A07HealthBaselineScreen() {
  const navigation = useAppNavigation()
  const form = useMeasurementForm()

  // Form state for condOther (never sent to backend, only local log)
  const [condOther, setCondOther] = useState<string | null>(null)

  const handleSave = async () => {
    const payload = form.createPayload()
    if (!payload) return

    try {
      const result = await form.saveBaseline(payload)
      if (result.success) {
        navigation.navigate('A-08')
      } else {
        form.setError(result.error ?? 'common.error')
      }
    } catch (e) {
      form.setError('common.network')
    }
  }

  const handleNotNow = () => {
    navigation.navigate('A-08')
  }

  return (
    <Screen testID="A-07" scroll>
      <View style={styles.content}>
        {/* Height section */}
        <View style={styles.field}>
          <Text variant="caption" color="muted" testID="baselineHeight-label">
            {t('a07.baselineHeightLabel')}
          </Text>
          <TextField
            value={form.baselineHeight ?? ''}
            onChangeText={form.onHeightChange}
            hint={t('a07.baselineHeightPlaceholder')}
            keyboardType="numeric"
            testID="baselineHeight"
          />
          {form.formErrors.baselineHeight && (
            <Text variant="caption" color="danger" testID="baselineHeight-error">
              {form.formErrors.baselineHeight}
            </Text>
          )}
          <Text variant="caption" color="muted" testID="baselineHeight-hint">
            {t('a07.baselineHeightHint')}
          </Text>
        </View>

        {/* Weight section */}
        <View style={styles.field}>
          <Text variant="caption" color="muted" testID="baselineWeight-label">
            {t('a07.baselineWeightLabel')}
          </Text>
          <TextField
            value={form.baselineWeight ?? ''}
            onChangeText={form.onWeightChange}
            hint={t('a07.baselineWeightPlaceholder')}
            keyboardType="numeric"
            testID="baselineWeight"
          />
          {form.formErrors.baselineWeight && (
            <Text variant="caption" color="danger" testID="baselineWeight-error">
              {form.formErrors.baselineWeight}
            </Text>
          )}
          <Text variant="caption" color="muted" testID="baselineWeight-hint">
            {t('a07.baselineWeightHint')}
          </Text>
        </View>

        {/* Heart condition */}
        <View style={styles.field}>
          <Text variant="caption" color="muted" testID="condHeart-label">
            {t('a07.condHeartLabel')}
          </Text>
          <Toggle
            testID="condHeart"
            onValueChange={form.onCondHeartToggle}
            value={form.condHeart ?? false}
            label={t('a07.condHeartYes')}
            accessibilityLabel={t('a07.condHeartYes')}
          />
          {form.formErrors.condHeart && (
            <Text variant="caption" color="danger" testID="condHeart-error">
              {form.formErrors.condHeart}
            </Text>
          )}
        </View>

        {/* Sleep condition */}
        <View style={styles.field}>
          <Text variant="caption" color="muted" testID="condSleep-label">
            {t('a07.condSleepLabel')}
          </Text>
          <Toggle
            testID="condSleep"
            onValueChange={form.onCondSleepToggle}
            value={form.condSleep ?? false}
            label={t('a07.condSleepYes')}
            accessibilityLabel={t('a07.condSleepYes')}
          />
          {form.formErrors.condSleep && (
            <Text variant="caption" color="danger" testID="condSleep-error">
              {form.formErrors.condSleep}
            </Text>
          )}
        </View>

        {/* Diabetes condition */}
        <View style={styles.field}>
          <Text variant="caption" color="muted" testID="condDiabetes-label">
            {t('a07.condDiabetesLabel')}
          </Text>
          <Toggle
            testID="condDiabetes"
            onValueChange={form.onCondDiabetesToggle}
            value={form.condDiabetes ?? false}
            label={t('a07.condDiabetesYes')}
            accessibilityLabel={t('a07.condDiabetesYes')}
          />
          {form.formErrors.condDiabetes && (
            <Text variant="caption" color="danger" testID="condDiabetes-error">
              {form.formErrors.condDiabetes}
            </Text>
          )}
        </View>

        {/* Other condition - stays in local state */}
        <View style={styles.field}>
          <Text variant="caption" color="muted" testID="condOther-label">
            {t('a07.condOtherLabel')}
          </Text>
          <Toggle
            testID="condOther"
            onValueChange={() => setCondOther((v) => (v === null ? 'other' : null))}
            value={condOther !== null}
            label={t('a07.condOtherYes')}
            accessibilityLabel={t('a07.condOtherYes')}
          />
          <Text variant="caption" color="muted" testID="condOther-hint">
            {t('a07.condOtherHint')}
          </Text>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            label={t('a07.saveBaseline')}
            testID="save-baseline"
            variant="primary"
            onPress={handleSave}
            disabled={form.isPending}
            loading={form.isPending}
          />
          <Button
            variant="link"
            label={t('a07.notNow')}
            testID="not-now-link"
            accessibilityLabel={t('a07.notNow')}
            onPress={handleNotNow}
          />
        </View>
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
