// TEMPO: A-06 Basic Profile Screen
import React from 'react'
import { StyleSheet, View } from 'react-native'

import { Button } from '@/components/Button'
import { RadioRow } from '@/components/RadioRow'
import { Screen } from '@/components/Screen'
import { Text } from '@/components/Text'
import { TextField } from '@/components/TextField'
import { useAppNavigation } from '@/app/navigation/useNavigation'
import { useProfileForm } from '@/features/onboarding/hooks/useProfileForm'
import { t } from '@/i18n'
import { spacing } from '@/theme/tokens'

const sexOptions = [
  { value: 'not_selected', labelKey: 'a06.sexNotSelected' },
  { value: 'female', labelKey: 'a06.sexFemale' },
  { value: 'male', labelKey: 'a06.sexMale' },
  { value: 'prefer_not_to_say', labelKey: 'a06.sexPreferNotToSay' },
] as const

export function A06ProfileScreen() {
  const navigation = useAppNavigation()
  const form = useProfileForm()

  const handleSave = async () => {
    const payload = form.createPayload()
    if (!payload) return

    // TODO: Call profile update service
    // const update = await profileService.updateProfile(payload)
    // if (update.success) {
    //   navigation.navigate('A-07')
    // } else {
    //   // Show error and retry
    // }
  }

  const handleLater = () => {
    // Advance onboarding only if state machine allows, otherwise record in OPEN_QUESTIONS.md
    navigation.navigate('A-07')
  }

  return (
    <Screen testID="A-06" scroll>
      <View style={styles.content}>
        {/* Display Name - required */}
        <View style={styles.field}>
          <Text variant="caption" color="muted" testID="profileName-label">
            {t('a06.displayNameLabel')}
          </Text>
          <TextField
            value={form.profileName ?? ''}
            onChangeText={form.onNameChange}
            hint={t('a06.displayNamePlaceholder')}
            testID="profileName"
          />
          {form.formErrors.profileName && (
            <Text variant="caption" color="danger" testID="profileName-error">
              {form.formErrors.profileName}
            </Text>
          )}
        </View>

        {/* Birth Date - optional */}
        <View style={styles.field}>
          <Text variant="caption" color="muted" testID="profileBirth-label">
            {t('a06.birthDateLabel')}
          </Text>
          <TextField
            value={form.profileBirth ?? ''}
            onChangeText={form.onBirthDateChange}
            hint={t('a06.birthDatePlaceholder')}
            keyboardType="numeric"
            testID="profileBirth"
          />
          {form.formErrors.profileBirth && (
            <Text variant="caption" color="danger">
              {form.formErrors.profileBirth}
            </Text>
          )}
        </View>

        {/* Sex - optional */}
        <View style={styles.field}>
          <Text variant="caption" color="muted" testID="profileSex-label">
            {t('a06.sexLabel')}
          </Text>
          <View style={styles.radioGroup}>
            {sexOptions.map((option) => (
              <RadioRow
                key={option.value}
                value={option.value}
                selectedValue={form.profileSex || 'not_selected'}
                onSelect={() => form.onSexChange(option.value)}
                label={t(option.labelKey)}
                accessibilityLabel={t(option.labelKey)}
                testID={`profileSex-${option.value}`}
                disabled={form.isPending}
              />
            ))}
          </View>
          {form.formErrors.profileSex && (
            <Text variant="caption" color="danger" testID="profileSex-error">
              {form.formErrors.profileSex}
            </Text>
          )}
        </View>

        {/* Save and Later actions */}
        <View style={styles.actions}>
          <Button
            label={t('a06.saveProfile')}
            testID="save-profile"
            variant="primary"
            onPress={handleSave}
            disabled={form.isPending}
            loading={form.isPending}
          />
          <Button
            variant="link"
            label={t('a06.later')}
            testID="later-link"
            accessibilityLabel={t('a06.later')}
            onPress={handleLater}
          />
        </View>
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: { flex: 1, gap: spacing.sectionGap },
  field: { gap: spacing.controlGap },
  radioGroup: { flexDirection: 'row', alignItems: 'center' },
  actions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.controlGap },
})
