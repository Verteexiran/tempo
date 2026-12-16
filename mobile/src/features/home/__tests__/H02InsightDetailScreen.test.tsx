import { beforeEach, describe, expect, it, jest } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react-native'
import React from 'react'

import { H02InsightDetailScreen } from '../screens/H02InsightDetailScreen'

import { t } from '@/i18n'

jest.mock('lucide-react-native', () => ({
  ChevronRight: () => null,
}))

jest.mock('@/app/navigation/useNavigation', () => ({
  useAppNavigation: () => ({ navigate: mockNavigate }),
}))

const mockNavigate = jest.fn()

const destinations = [
  ['evidence-factor', 'S-05'],
  ['evidence-source', 'DVC-04'],
  ['evidence-received', 'H-06'],
  ['evidence-quality', 'H-06'],
  ['action-related-metric', 'S-05'],
  ['action-assistant-explanation', 'AI-02'],
] as const

describe('H02InsightDetailScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('shows the empty insight, the not-medical notice and the data warning', async () => {
    await render(<H02InsightDetailScreen />)

    expect(screen.getByTestId('H-02')).toBeTruthy()
    expect(screen.getByText(t('h02.insightUnavailable'))).toBeTruthy()
    expect(screen.getByTestId('not-medical-interpretation')).toBeTruthy()
    expect(screen.getByTestId('data-quality-warning')).toBeTruthy()
    expect(screen.queryByText('0')).toBeNull()
  })

  it('renders all 6 controls and navigates each to its ScreenId', async () => {
    await render(<H02InsightDetailScreen />)

    for (const [testID, screenId] of destinations) {
      expect(screen.getByTestId(testID)).toBeTruthy()
      await fireEvent.press(screen.getByTestId(testID))
      expect(mockNavigate).toHaveBeenLastCalledWith(screenId)
    }
    expect(mockNavigate).toHaveBeenCalledTimes(destinations.length)
  })
})
