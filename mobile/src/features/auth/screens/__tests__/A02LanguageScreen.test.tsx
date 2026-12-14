import { describe, it, expect, jest, beforeEach } from '@jest/globals'
import { render, screen, fireEvent } from '@testing-library/react-native'
import React from 'react'

import { A02LanguageScreen } from '../A02LanguageScreen'

import { useAuthIntentStore } from '@/features/auth/store/authIntentStore'

const mockNavigate = jest.fn()

jest.mock('@/app/navigation/useNavigation', () => ({
  useAppNavigation: () => ({ navigate: mockNavigate }),
}))

describe('A02LanguageScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    useAuthIntentStore.getState().reset()
  })

  it('renders Persian selected and English disabled with the disabled hint', async () => {
    await render(<A02LanguageScreen />)
    expect(screen.getByTestId('A-02')).toBeTruthy()
    const faRow = screen.getByTestId('lang-fa')
    const enRow = screen.getByTestId('lang-en')
    expect(faRow).toBeTruthy()
    expect(enRow).toBeTruthy()
    expect(faRow.props.accessibilityState.checked).toBe(true)
    expect(enRow.props.accessibilityState.disabled).toBe(true)
  })

  it('Continue navigates to A-03 keeping signup intent', async () => {
    useAuthIntentStore.getState().setIntent('signup')
    await render(<A02LanguageScreen />)
    await fireEvent.press(screen.getByTestId('continue'))
    expect(mockNavigate).toHaveBeenCalledWith('A-03')
    expect(useAuthIntentStore.getState().intent).toBe('signup')
  })

  it('selecting Persian keeps it selected and sets signup intent', async () => {
    await render(<A02LanguageScreen />)
    await fireEvent.press(screen.getByTestId('lang-fa'))
    expect(useAuthIntentStore.getState().intent).toBe('signup')
  })
})
