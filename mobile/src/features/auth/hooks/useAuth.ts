import { useMutation } from '@tanstack/react-query'

import { requestOtp, verifyOtp, refreshSession, logout } from '@/services/api/services/auth'
import { getOnboardingState } from '@/services/api/services/onboarding'

export function useRequestOtp() {
  return useMutation({
    mutationKey: ['auth', 'requestOtp'],
    mutationFn: (variables: { phone: string; intent: 'signup' | 'login' }) => requestOtp(variables),
  })
}

export function useVerifyOtp() {
  return useMutation({
    mutationKey: ['auth', 'verifyOtp'],
    mutationFn: (variables: { phone: string; code: string }) => verifyOtp(variables),
  })
}

export function useRefreshSession() {
  return useMutation({
    mutationKey: ['auth', 'refreshSession'],
    mutationFn: () => refreshSession(),
  })
}

export function useLogout() {
  return useMutation({
    mutationKey: ['auth', 'logout'],
    mutationFn: () => logout(),
  })
}

/** Fetch the authenticated user's onboarding state (requires a valid session). */
export async function fetchOnboardingState(): Promise<{ state: string }> {
  return getOnboardingState()
}
