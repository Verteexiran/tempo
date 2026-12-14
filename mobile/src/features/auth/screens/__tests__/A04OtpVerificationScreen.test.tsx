import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { describe, it, expect, jest, beforeEach } from '@jest/globals'
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native'
import React from 'react'

import { A04OtpVerificationScreen } from '../A04OtpVerificationScreen'

import type { OTVerifyResponse } from '@/services/api/services/auth'

import { requestOtp, verifyOtp } from '@/services/api/services/auth'
import { getOnboardingState } from '@/services/api/services/onboarding'
import { useAuthIntentStore } from '@/features/auth/store/authIntentStore'
import { useSessionStore } from '@/features/auth/store/sessionStore'
import { t } from '@/i18n'

const mockDispatch = jest.fn()

jest.mock('@/services/api/services/auth', () => ({
  requestOtp: jest.fn(),
  verifyOtp: jest.fn(),
  refreshSession: jest.fn(),
  logout: jest.fn(),
}))

jest.mock('@/services/api/services/onboarding', () => ({
  advanceOnboarding: jest.fn(),
  getOnboardingState: jest.fn(),
  checkInitialData: jest.fn(),
}))

jest.mock('@/features/auth/utils/devMode', () => ({
  isDevMode: () => false,
}))

jest.mock('@react-navigation/native', () => {
  const actual = jest.requireActual<typeof import('@react-navigation/native')>(
    '@react-navigation/native',
  )
  return {
    ...actual,
    useNavigation: jest.fn(() => ({ dispatch: mockDispatch })),
  }
})

async function renderScreen() {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false, gcTime: Infinity } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <A04OtpVerificationScreen />
    </QueryClientProvider>,
  )
}

const successfulVerification: OTVerifyResponse = {
  access_token: 'test-access',
  expires_in: 3600,
  refresh_token: 'test-refresh',
  user: { id: 'user-1', is_new_user: true, onboarding_state: 'not_started' },
}

describe('A04OtpVerificationScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    useAuthIntentStore.getState().reset()
    useAuthIntentStore.getState().setIntent('signup')
    useAuthIntentStore.getState().setPhone('09121234567')
    useSessionStore.setState({ status: 'signedOut', accessToken: null, refreshToken: null })

    jest.mocked(requestOtp).mockResolvedValue({
      cooldown_seconds: 30,
      expires_in_seconds: 300,
    })
    jest.mocked(verifyOtp).mockImplementation(async ({ code }) => {
      if (code === '123456') return successfulVerification
      throw new Error('wrong code')
    })
    jest.mocked(getOnboardingState).mockResolvedValue({ state: 'not_started' })
  })

  it('renders six OTP cells with test IDs and masked phone', async () => {
    await renderScreen()
    expect(screen.getByTestId('A-04')).toBeTruthy()
    expect(screen.getByTestId('otpDigit1')).toBeTruthy()
    expect(screen.getByTestId('otpDigit2')).toBeTruthy()
    expect(screen.getByTestId('otpDigit3')).toBeTruthy()
    expect(screen.getByTestId('otpDigit4')).toBeTruthy()
    expect(screen.getByTestId('otpDigit5')).toBeTruthy()
    expect(screen.getByTestId('otpDigit6')).toBeTruthy()
    expect(screen.getByText(t('a04.instruction', { phone: '+98912***4567' }))).toBeTruthy()
  })

  it('wrong code shows error and does not store tokens', async () => {
    await renderScreen()
    await fireEvent.changeText(screen.getByTestId('otpDigit1'), '000000')
    await fireEvent.press(screen.getByTestId('verify-otp'))

    await waitFor(() => expect(screen.getByText(t('a04.attemptsMessage'))).toBeTruthy())
    expect(verifyOtp).toHaveBeenCalledWith({ phone: '09121234567', code: '000000' })
    expect(useSessionStore.getState().accessToken).toBeNull()
    expect(useSessionStore.getState().refreshToken).toBeNull()
  })

  it('stores tokens and routes after successful verification', async () => {
    await renderScreen()
    await fireEvent.changeText(screen.getByTestId('otpDigit1'), '123456')
    await fireEvent.press(screen.getByTestId('verify-otp'))

    await waitFor(() => expect(mockDispatch).toHaveBeenCalled())
    expect(verifyOtp).toHaveBeenCalledWith({ phone: '09121234567', code: '123456' })
    expect(useSessionStore.getState().accessToken).toBe('test-access')
    expect(useSessionStore.getState().refreshToken).toBe('test-refresh')
  })

  it('disables resend during the store cooldown', async () => {
    useAuthIntentStore.getState().setCooldown(Date.now() + 60_000, Date.now() + 300_000)
    await renderScreen()

    await waitFor(() =>
      expect(screen.getByTestId('resend-otp').props.accessibilityState.disabled).toBe(true),
    )
  })

  it('hides the development-only hint when development mode is off', async () => {
    await renderScreen()
    expect(screen.queryByText(t('a04.devTestOnlyHint'))).toBeNull()
  })
})
