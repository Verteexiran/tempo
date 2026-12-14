import { describe, it, expect } from '@jest/globals'

import { firstRouteForOnboardingState } from '../authGuard'

describe('authGuard routing table', () => {
  it('maps not_started and consents to A-05', () => {
    expect(firstRouteForOnboardingState('not_started')).toBe('A-05')
    expect(firstRouteForOnboardingState('consents')).toBe('A-05')
  })

  it('maps profile to A-06', () => {
    expect(firstRouteForOnboardingState('profile')).toBe('A-06')
  })

  it('maps baseline to A-07', () => {
    expect(firstRouteForOnboardingState('baseline')).toBe('A-07')
  })

  it('maps permissions to A-08', () => {
    expect(firstRouteForOnboardingState('permissions')).toBe('A-08')
  })

  it('maps devices to A-09', () => {
    expect(firstRouteForOnboardingState('devices')).toBe('A-09')
  })

  it('maps readiness to A-10', () => {
    expect(firstRouteForOnboardingState('readiness')).toBe('A-10')
  })

  it('maps completed to MainTabs', () => {
    expect(firstRouteForOnboardingState('completed')).toBe('MainTabs')
  })

  it('falls back to A-05 for unknown states', () => {
    expect(firstRouteForOnboardingState('unknown_state')).toBe('A-05')
  })
})
