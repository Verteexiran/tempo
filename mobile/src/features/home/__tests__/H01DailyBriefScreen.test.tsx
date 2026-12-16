import { beforeEach, describe, expect, it, jest } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react-native'
import React from 'react'

import { H01DailyBriefScreen } from '../screens/H01DailyBriefScreen'

import { t } from '@/i18n'

jest.mock('lucide-react-native', () => ({
  ChevronRight: () => null,
}))

jest.mock('@/app/navigation/useNavigation', () => ({
  useAppNavigation: () => ({ navigate: mockNavigate }),
}))

const mockNavigate = jest.fn()

const destinations = [
  ['navigate-S-05', 'S-05'],
  ['navigate-S-06', 'S-06'],
  ['navigate-S-04', 'S-04'],
  ['navigate-H-06', 'H-06'],
  ['action-insight-detail', 'H-02'],
  ['action-recommendation-detail', 'H-03'],
  ['action-assistant', 'AI-01'],
] as const

describe('H01DailyBriefScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('shows honest empty states without invented values', async () => {
    await render(<H01DailyBriefScreen />)

    expect(screen.getByTestId('H-01')).toBeTruthy()
    expect(screen.getByText(t('h01.title'))).toBeTruthy()
    expect(screen.getByText(t('h01.summaryEmpty'))).toBeTruthy()
    expect(screen.getByText(t('h01.recommendationEmpty'))).toBeTruthy()
    expect(screen.queryByText('0')).toBeNull()
  })

  it('renders all 7 controls and navigates each to its ScreenId', async () => {
    await render(<H01DailyBriefScreen />)

    for (const [testID, screenId] of destinations) {
      expect(screen.getByTestId(testID)).toBeTruthy()
      await fireEvent.press(screen.getByTestId(testID))
      expect(mockNavigate).toHaveBeenLastCalledWith(screenId)
    }
    expect(mockNavigate).toHaveBeenCalledTimes(destinations.length)
  })
})
