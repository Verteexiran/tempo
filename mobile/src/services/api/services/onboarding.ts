// Onboarding service module - thin wrappers from the OpenAPI schema

import type { ApiError } from '@/services/api/client'
import type { components, paths } from '@/services/api/generated/schema'

import { apiPost, apiGet } from '@/services/api/client'

export type OnboardingAdvance = components['schemas']['OnboardingAdvance']
export type OnboardingState =
  paths['/api/v1/onboarding/state']['get']['responses'][200]['content']['application/json'] & {
    state: string
  }
type OnboardingAdvanceResponse =
  paths['/api/v1/onboarding/advance']['post']['responses'][200]['content']['application/json']

// Advance onboarding state
export async function advanceOnboarding(
  toState: OnboardingAdvance['to_state'],
): Promise<OnboardingAdvanceResponse> {
  try {
    const response = await apiPost<OnboardingAdvanceResponse, OnboardingAdvance>(
      '/api/v1/onboarding/advance',
      { to_state: toState },
    )
    return response
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      throw error // ApiError
    }
    throw new Error('Network error advancing onboarding')
  }
}

// Get current onboarding state for the authenticated user
export async function getOnboardingState(): Promise<OnboardingState> {
  try {
    const response = await apiGet<OnboardingState>('/api/v1/onboarding/state')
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
