import { beforeEach, describe, expect, it, jest } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react-native'
import React from 'react'

import { H00HomeDashboardScreen } from '../screens/H00HomeDashboardScreen'

import { t } from '@/i18n'

jest.mock('lucide-react-native', () => ({
  ChevronRight: () => null,
}))

jest.mock('@/app/navigation/useNavigation', () => ({
  useAppNavigation: () => ({ navigate: mockNavigate }),
}))

const mockNavigate = jest.fn()

const destinations = [
  ['navigate-H-01', 'H-01'],
  ['navigate-S-00', 'S-00'],
  ['navigate-S-05', 'S-05'],
  ['navigate-S-04', 'S-04'],
  ['navigate-S-06', 'S-06'],
  ['navigate-S-07', 'S-07'],
  ['navigate-H-02', 'H-02'],
  ['navigate-H-03', 'H-03'],
  ['navigate-H-06', 'H-06'],
  ['navigate-H-07', 'H-07'],
  ['navigate-H-04', 'H-04'],
  ['navigate-SOS-00', 'SOS-00'],
] as const

describe('H00HomeDashboardScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('shows missing-data states without invented scores and renders all 12 routes', async () => {
    await render(<H00HomeDashboardScreen />)

    expect(screen.getByTestId('H-00')).toBeTruthy()
    expect(screen.getByTestId('today-status-card')).toBeTruthy()
    expect(screen.getByText(t('home.scoreUnavailableTitle'))).toBeTruthy()
    expect(screen.queryByText('0')).toBeNull()
    for (const [testID] of destinations) {
      expect(screen.getByTestId(testID)).toBeTruthy()
    }
  })

  it('navigates each dashboard control to its registered ScreenId', async () => {
    await render(<H00HomeDashboardScreen />)

    for (const [testID, screenId] of destinations) {
      await fireEvent.press(screen.getByTestId(testID))
      expect(mockNavigate).toHaveBeenLastCalledWith(screenId)
    }
    expect(mockNavigate).toHaveBeenCalledTimes(destinations.length)
  })
})
