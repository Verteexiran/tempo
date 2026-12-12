import React, { useEffect } from 'react'
import { I18nManager, Text, View } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { NavigationContainer } from '@react-navigation/native'
import { QueryClientProvider } from '@tanstack/react-query'
import { useFonts } from 'expo-font'
import * as SplashScreen from 'expo-splash-screen'
import * as Updates from 'expo-updates'

import vazirmatnBold from '../assets/fonts/Vazirmatn-Bold.ttf'
import vazirmatnMedium from '../assets/fonts/Vazirmatn-Medium.ttf'
import vazirmatnRegular from '../assets/fonts/Vazirmatn-Regular.ttf'

import { RootStackNavigator } from './app/navigation/RootStackNavigator'
import { queryClient } from './services/api/queries/queryClient'
import './i18n'
import { t } from './i18n'

SplashScreen.preventAutoHideAsync()

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    'Vazirmatn-Regular': vazirmatnRegular,
    'Vazirmatn-Medium': vazirmatnMedium,
    'Vazirmatn-Bold': vazirmatnBold,
  })

  useEffect(() => {
    const directionChanged = I18nManager.isRTL === false
    I18nManager.allowRTL(true)
    I18nManager.forceRTL(true)
    if (directionChanged && !__DEV__) {
      void Updates.reloadAsync()
    }
  }, [])

  useEffect(() => {
    if (fontsLoaded || fontError) void SplashScreen.hideAsync()
  }, [fontsLoaded, fontError])

  if (fontError) {
    return (
      <View testID="font-error" style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>{t('app.fontError')}</Text>
      </View>
    )
  }

  if (!fontsLoaded) return null

  return (
    <SafeAreaProvider testID="root">
      <QueryClientProvider client={queryClient}>
        <NavigationContainer>
          <RootStackNavigator />
        </NavigationContainer>
      </QueryClientProvider>
    </SafeAreaProvider>
  )
}
