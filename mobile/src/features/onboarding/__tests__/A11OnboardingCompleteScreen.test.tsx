// TEMPO: A-11 Onboarding Complete Screen Tests
import { beforeEach, describe, expect, it, jest } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react-native'
import React from 'react'

import { A11OnboardingCompleteScreen } from '@/features/onboarding/screens/A11OnboardingCompleteScreen'
import { t } from '@/i18n'
import { completeOnboarding } from '@/services/api/services/onboarding'

const mockNavigate = jest.fn()

jest.mock('@/app/navigation/useNavigation', () => ({
  useAppNavigation: () => ({ navigate: mockNavigate }),
}))

jest.mock('@/services/api/services/onboarding', () => ({
  completeOnboarding: jest.fn(),
  checkInitialData: jest.fn(),
}))

const mockCompleteOnboarding = jest.mocked(completeOnboarding)

beforeEach(() => {
  jest.clearAllMocks()
  mockCompleteOnboarding.mockResolvedValue({ state: 'completed' })
})

describe('A11 Onboarding Complete', () => {
  it('renders summary fields with the localized missing state', async () => {
    await render(<A11OnboardingCompleteScreen />)
    await screen.findByTestId('A-11')

    expect(screen.getByTestId('phone-value').props.children).toBe(t('a11.notSet'))
    expect(screen.getByTestId('displayName-value').props.children).toBe(t('a11.notSet'))
    expect(screen.getByTestId('deviceState-value').props.children).toBe(t('a11.notSet'))
    expect(screen.getByTestId('aiPermission-value').props.children).toBe(t('a11.notSet'))
  })

  it('completes onboarding before navigating to H-00', async () => {
    await render(<A11OnboardingCompleteScreen />)
    await fireEvent.press(screen.getByTestId('go-to-dashboard'))

    await screen.findByTestId('success-message')
    expect(mockCompleteOnboarding).toHaveBeenCalledTimes(1)
    expect(mockNavigate).toHaveBeenCalledWith('H-00')
  })

  it('retries completion after a failed request', async () => {
    mockCompleteOnboarding
      .mockRejectedValueOnce(new Error('service unavailable'))
      .mockResolvedValueOnce({ state: 'completed' })
    await render(<A11OnboardingCompleteScreen />)
    await fireEvent.press(screen.getByTestId('go-to-dashboard'))

    await screen.findByTestId('retry-button')
    expect(screen.getByTestId('error-message').props.children).toBe(t('errors.generic'))
    await fireEvent.press(screen.getByTestId('retry-button'))

    await screen.findByTestId('success-message')
    expect(mockCompleteOnboarding).toHaveBeenCalledTimes(2)
    expect(mockNavigate).toHaveBeenCalledWith('H-00')
  })

  it('shows an error and does not navigate when completion fails', async () => {
    mockCompleteOnboarding.mockRejectedValueOnce(new Error('service unavailable'))
    await render(<A11OnboardingCompleteScreen />)
    await fireEvent.press(screen.getByTestId('go-to-dashboard'))

    await screen.findByTestId('error-message')
    expect(screen.getByTestId('error-message').props.children).toBe(t('errors.generic'))
    expect(mockNavigate).not.toHaveBeenCalled()
  })
})
