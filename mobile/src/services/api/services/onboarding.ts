// Onboarding service module - thin wrappers from the OpenAPI schema

import type { ApiError } from '@/services/api/client'

import { apiPost, apiGet } from '@/services/api/client'

// Types from the API schema
export type OnboardingAdvance = {
  to_state:
    | 'not_started'
    | 'consents'
    | 'profile'
    | 'baseline'
    | 'permissions'
    | 'devices'
    | 'readiness'
    | 'completed'
}

export type OnboardingState = {
  state: string
}

// Advance onboarding state
export async function advanceOnboarding(
  toState: OnboardingAdvance['to_state'],
): Promise<{ status: string }> {
  try {
    const response = await apiPost('/api/v1/onboarding/advance', { to_state: toState })
    return response
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      throw error // ApiError
    }
    throw new Error('Network error advancing onboarding')
  }
}

// Get current onboarding state for the authenticated user
export async function getOnboardingState(): Promise<{ state: string }> {
  try {
    const response = await apiGet<{ state: string }>('/api/v1/onboarding/state')
    return response
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      throw error // ApiError
    }
    throw new Error('Network error getting onboarding state')
  }
}

// Check initial data readiness
export async function checkInitialData(): Promise<{ ready: boolean; message?: string }> {
  try {
    const response = await apiGet('/api/v1/onboarding/check-initial-data')
    return response
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      throw error // ApiError
    }
    throw new Error('Network error checking initial data')
  }
}
