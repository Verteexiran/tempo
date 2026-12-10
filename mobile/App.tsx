import { useEffect, useState } from 'react'
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native'
import * as SplashScreen from 'expo-splash-screen'
import { useFonts } from 'expo-font'
import { I18nManager } from 'react-native'
import * as Updates from 'expo-updates'

import { Text } from '@/components/Text'
import { fa } from '@/i18n/fa'
import { theme } from '@/theme/tokens'

// Keep the splash screen visible until the Vazirmatn fonts are ready so the app
// never renders with the wrong font, then hide it once they load.
SplashScreen.preventAutoHideAsync()

const FONTS = {
  /* eslint-disable @typescript-eslint/no-require-imports */
  'Vazirmatn-Regular': require('./assets/fonts/Vazirmatn-Regular.ttf'),
  'Vazirmatn-Medium': require('./assets/fonts/Vazirmatn-Medium.ttf'),
  'Vazirmatn-Bold': require('./assets/fonts/Vazirmatn-Bold.ttf'),
  /* eslint-enable @typescript-eslint/no-require-imports */
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts(FONTS)
  const [showError, setShowError] = useState<boolean>(false)

  // Force RTL at startup. Android requires a one-time reload after forceRTL for
  // the direction to take effect, so reload only when the direction actually
  // changed and only on Android. After the reload rtlEnabled is true, so this
  // never reloads again.
  useEffect(() => {
    const constants = I18nManager.getConstants()
    if (constants.isRTL === false) {
      I18nManager.allowRTL(true)
      I18nManager.forceRTL(true)
      if (Platform.OS === 'android' && process.env.NODE_ENV !== 'test') {
        void Updates.reloadAsync()
      }
    }
  }, [])

  useEffect(() => {
    if (fontsLoaded) {
      void SplashScreen.hideAsync()
    }
  }, [fontsLoaded])

  useEffect(() => {
    if (fontError) {
      void SplashScreen.hideAsync()
      setShowError(true)
    }
  }, [fontError])

  if (showError) {
    return (
      <View testID="root" style={styles.root}>
        <Text variant="h1" color="white">
          {fa.errors.title}
        </Text>
        <Text variant="body" color="muted">
          {fa.errors.generic}
        </Text>
        <Text variant="caption" color="mint" onPress={() => setShowError(false)}>
          {fa.common.retry}
        </Text>
      </View>
    )
  }

  return (
    <View testID="root" style={styles.root}>
      {fontsLoaded ? (
        <Text variant="hero" color="white">
          {fa.common.appName}
        </Text>
      ) : (
        <ActivityIndicator size="large" color={theme.colors.mint} />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.colors.page,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
