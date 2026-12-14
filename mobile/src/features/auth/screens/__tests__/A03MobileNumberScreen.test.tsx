import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { describe, it, expect, jest, beforeEach } from '@jest/globals'
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native'
import React from 'react'

import { A03MobileNumberScreen } from '../A03MobileNumberScreen'

import { requestOtp } from '@/services/api/services/auth'
import { useAuthIntentStore } from '@/features/auth/store/authIntentStore'
import { t } from '@/i18n'

jest.mock('@/app/navigation/useNavigation', () => ({
  useAppNavigation: () => ({ navigate: mockNavigate }),
}))

jest.mock('@/services/api/services/auth', () => ({
  requestOtp: jest.fn(),
  verifyOtp: jest.fn(),
  refreshSession: jest.fn(),
  logout: jest.fn(),
}))

const mockNavigate = jest.fn()

async function renderScreen() {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false, gcTime: Infinity } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <A03MobileNumberScreen />
    </QueryClientProvider>,
  )
}

describe('A03MobileNumberScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    useAuthIntentStore.getState().reset()
    useAuthIntentStore.getState().setIntent('signup')
    jest.mocked(requestOtp).mockResolvedValue({
      cooldown_seconds: 30,
      expires_in_seconds: 300,
    })
  })

  it('requests OTP once with normalized phone and navigates on success', async () => {
    await renderScreen()
    await fireEvent.changeText(screen.getByTestId('phone-input'), '09121234567')
    await fireEvent.press(screen.getByTestId('send-otp'))

    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('A-04'))
    expect(requestOtp).toHaveBeenCalledTimes(1)
    expect(requestOtp).toHaveBeenCalledWith({ phone: '09121234567', intent: 'signup' })
    expect(useAuthIntentStore.getState().phone).toBe('09121234567')
    expect(useAuthIntentStore.getState().otpCooldownUntil).not.toBeNull()
    expect(useAuthIntentStore.getState().otpExpiresAt).not.toBeNull()
  })

  it('blocks invalid phone with localized error without calling the service', async () => {
    await renderScreen()
    await fireEvent.changeText(screen.getByTestId('phone-input'), 'invalid')
    await fireEvent.press(screen.getByTestId('send-otp'))

    await waitFor(() => expect(screen.getByText(t('a03.errorInvalid'))).toBeTruthy())
    expect(requestOtp).not.toHaveBeenCalled()
    expect(mockNavigate).not.toHaveBeenCalled()
  })
})
