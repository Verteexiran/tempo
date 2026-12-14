import { useEffect, useState } from 'react'
import { CommonActions, useNavigation as useReactNavigation } from '@react-navigation/native'

import type { NavigationProp, ParamListBase } from '@react-navigation/native'
import type { ScreenId } from './generated/screens'

import { secureStorage } from '@/services/secureStorage'
import { useSessionStore } from '@/features/auth/store/sessionStore'
import { refreshSession } from '@/services/api/services/auth'
import { fetchOnboardingState } from '@/features/auth/hooks/useAuth'

export type OnboardingStateName =
  | 'not_started'
  | 'consents'
  | 'profile'
  | 'baseline'
  | 'permissions'
  | 'devices'
  | 'readiness'
  | 'completed'

/** Pure routing table: onboarding state -> first screen to resume at. */
export function firstRouteForOnboardingState(state: string): ScreenId | 'MainTabs' {
  switch (state) {
    case 'not_started':
    case 'consents':
      return 'A-05'
    case 'profile':
      return 'A-06'
    case 'baseline':
      return 'A-07'
    case 'permissions':
      return 'A-08'
    case 'devices':
      return 'A-09'
    case 'readiness':
      return 'A-10'
    case 'completed':
      return 'MainTabs'
    default:
      return 'A-05'
  }
}

/** Root session guard. Runs once on app start inside A-00: */
export function useAuthGuard() {
  const navigation = useReactNavigation<NavigationProp<ParamListBase>>()
  const [checking, setChecking] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true
    async function run() {
      try {
        const refreshToken = secureStorage.getRefreshToken()
        if (!refreshToken) {
          if (mounted) {
            setChecking(false)
            setError(null)
          }
          return
        }
        setChecking(true)
        await refreshSession()
        const { state } = await fetchOnboardingState()
        if (mounted) {
          const route = firstRouteForOnboardingState(state)
          void navigation.dispatch(CommonActions.navigate({ name: route as string }))
          setChecking(false)
          setError(null)
        }
      } catch (err: unknown) {
        if (mounted) {
          // 401 after refresh failure or any other failure: clear session and
          // return to the A-00 choices. Never claim a session was verified.
          await useSessionStore.getState().signOut()
          setError('session check failed')
          setChecking(false)
        }
      }
    }
    void run()
    return () => {
      mounted = false
    }
  }, [navigation])

  return { checking, error }
}
