import React from 'react'
import { View } from 'react-native'

import { Screen } from '@/components/Screen'
import { Text } from '@/components/Text'
import { Button } from '@/components/Button'
import { RadioRow } from '@/components/RadioRow'
import { useAuthIntentStore } from '@/features/auth/store/authIntentStore'
import { useAppNavigation } from '@/app/navigation/useNavigation'
import { t } from '@/i18n'
import { spacing } from '@/theme/tokens'

export function A02LanguageScreen() {
  const [selectedLang, setSelectedLang] = React.useState<'fa' | 'en'>('fa')
  const setIntent = useAuthIntentStore((state) => state.setIntent)
  const navigate = useAppNavigation().navigate

  const onSelectFa = () => {
    setSelectedLang('fa')
    setIntent('signup')
  }

  const onContinue = () => {
    void navigate('A-03')
  }

  return (
    <Screen testID="A-02" scroll>
      <View style={{ flex: 1, gap: spacing.sectionGap }}>
        <Text variant="h2" color="white">
          {t('a02.title')}
        </Text>
        <Text variant="caption" color="muted">
          {t('a02.explanation')}
        </Text>
        <RadioRow
          testID="lang-fa"
          value="fa"
          selectedValue={selectedLang}
          onSelect={onSelectFa}
          label={t('a02.langFa')}
          accessibilityLabel={t('a02.langFa')}
        />
        <RadioRow
          testID="lang-en"
          value="en"
          selectedValue={selectedLang}
          onSelect={undefined}
          disabled
          label={t('a02.langEn')}
          accessibilityLabel={t('a02.langEn')}
        />
        <Text variant="caption" color="subtle">
          {t('a02.langEnHint')}
        </Text>
        <Button
          variant="primary"
          label={t('common.continue')}
          testID="continue"
          accessibilityLabel={t('common.continue')}
          onPress={onContinue}
        />
      </View>
    </Screen>
  )
}
