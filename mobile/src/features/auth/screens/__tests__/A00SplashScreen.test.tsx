import { describe, it, expect, jest, beforeEach } from '@jest/globals'
import { render, screen, fireEvent } from '@testing-library/react-native'
import React from 'react'

import { A00SplashScreen } from '../A00SplashScreen'

import { useAuthIntentStore } from '@/features/auth/store/authIntentStore'

const mockNavigate = jest.fn()

jest.mock('@/app/navigation/authGuard', () => ({
  useAuthGuard: () => ({ checking: false, error: null }),
}))

jest.mock('@/app/navigation/useNavigation', () => ({
  useAppNavigation: () => ({ navigate: mockNavigate }),
}))

describe('A00SplashScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    useAuthIntentStore.getState().reset()
  })

  it('renders the two entry choices when no session is being checked', async () => {
    await render(<A00SplashScreen />)
    expect(screen.getByTestId('A-00')).toBeTruthy()
    expect(screen.getByTestId('start-signup')).toBeTruthy()
    expect(screen.getByTestId('start-login')).toBeTruthy()
  })

  it('start-signup sets intent signup and navigates to A-01', async () => {
    await render(<A00SplashScreen />)
    await fireEvent.press(screen.getByTestId('start-signup'))
    expect(useAuthIntentStore.getState().intent).toBe('signup')
    expect(mockNavigate).toHaveBeenCalledWith('A-01')
  })

  it('start-login sets intent login and navigates to A-03', async () => {
    await render(<A00SplashScreen />)
    await fireEvent.press(screen.getByTestId('start-login'))
    expect(useAuthIntentStore.getState().intent).toBe('login')
    expect(mockNavigate).toHaveBeenCalledWith('A-03')
  })
})
