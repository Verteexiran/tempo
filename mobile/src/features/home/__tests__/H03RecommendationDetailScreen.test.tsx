import { beforeEach, describe, expect, it, jest } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react-native'
import React from 'react'

import { H03RecommendationDetailScreen } from '../screens/H03RecommendationDetailScreen'

import { t } from '@/i18n'

jest.mock('lucide-react-native', () => ({
  ChevronRight: () => null,
}))

jest.mock('@/app/navigation/useNavigation', () => ({
  useAppNavigation: () => ({ navigate: mockNavigate }),
}))

const mockNavigate = jest.fn()

describe('H03RecommendationDetailScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('shows the empty recommendation state with no invented text', async () => {
    await render(<H03RecommendationDetailScreen />)

    expect(screen.getByTestId('H-03')).toBeTruthy()
    expect(screen.getByText(t('h03.recommendationUnavailable'))).toBeTruthy()
    expect(screen.getByText(t('h03.actionsUnavailableHint'))).toBeTruthy()
  })

  it('keeps done, later and dismiss inactive while no recommendation exists', async () => {
    await render(<H03RecommendationDetailScreen />)

    for (const testID of ['recommend-done', 'recommend-later', 'recommend-dismiss']) {
      expect(screen.getByTestId(testID)).toBeTruthy()
      await fireEvent.press(screen.getByTestId(testID))
    }
    expect(mockNavigate).not.toHaveBeenCalled()
  })

  it('opens AI-06 from the reminder link only', async () => {
    await render(<H03RecommendationDetailScreen />)

    await fireEvent.press(screen.getByTestId('navigate-AI-06'))
    expect(mockNavigate).toHaveBeenCalledTimes(1)
    expect(mockNavigate).toHaveBeenLastCalledWith('AI-06')
  })
})
