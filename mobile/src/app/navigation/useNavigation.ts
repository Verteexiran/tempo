import { CommonActions, useNavigation as useReactNavigation } from '@react-navigation/native'

import { getScreenTab, requiresAuth, requiresOnboardingComplete } from './registry'

import type { NavigationProp, ParamListBase } from '@react-navigation/native'
import type { ScreenId } from './generated/screens'

export function navigate(screenId: ScreenId, params?: unknown) {
  void params
  return screenId
}

export function goBack() {
  return undefined
}

export function useAppNavigation() {
  const navigation = useReactNavigation<NavigationProp<ParamListBase>>()
  return {
    navigate: (screenId: ScreenId) =>
      navigation.dispatch(CommonActions.navigate({ name: screenId })),
    goBack: () => {
      if (navigation.canGoBack()) navigation.goBack()
    },
    getTabForScreen: getScreenTab,
    checkAuth: requiresAuth,
    checkOnboarding: requiresOnboardingComplete,
  }
}

export const deepLinkConfig = {
  prefixes: ['tempo://'],
  config: {
    screens: {
      'H-05': 'notifications/:notificationId?',
      'S-03': 'sora',
      'SOS-00': 'sos',
    },
  },
}
