import { beforeEach, describe, expect, it, jest } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react-native'
import React from 'react'

import { H06DataFreshnessScreen } from '../screens/H06DataFreshnessScreen'

import { t } from '@/i18n'

jest.mock('lucide-react-native', () => ({
  ChevronRight: () => null,
}))

jest.mock('@/app/navigation/useNavigation', () => ({
  useAppNavigation: () => ({ navigate: mockNavigate }),
}))

const mockNavigate = jest.fn()

describe('H06DataFreshnessScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders source and freshness as unknown rather than claiming unverified states', async () => {
    await render(<H06DataFreshnessScreen />)

    expect(screen.getByTestId('H-06')).toBeTruthy()
    expect(screen.getByText(t('home.networkStatusUnknown'))).toBeTruthy()
    expect(screen.getByText(t('home.deviceStatusUnknown'))).toBeTruthy()
    expect(screen.getByText(t('home.osPermissionUnknown'))).toBeTruthy()
    expect(screen.getByTestId('last-sync-time').props.children).toBe(t('home.lastSyncUnknown'))
  })

  it('navigates to privacy, device, permission, and sync history destinations', async () => {
    await render(<H06DataFreshnessScreen />)

    const destinations = [
      ['navigate-P-04', 'P-04'],
      ['navigate-DVC-04', 'DVC-04'],
      ['navigate-P-05', 'P-05'],
      ['sync-history-link', 'DVC-05'],
    ] as const

    for (const [testID, screenId] of destinations) {
      await fireEvent.press(screen.getByTestId(testID))
      expect(mockNavigate).toHaveBeenLastCalledWith(screenId)
    }
    expect(mockNavigate).toHaveBeenCalledTimes(destinations.length)
  })

  it('keeps device sync unavailable until a real source integration exists', async () => {
    await render(<H06DataFreshnessScreen />)

    const syncButton = screen.getByTestId('sync-now')
    expect(syncButton.props.accessibilityState.disabled).toBe(true)
    expect(screen.getByText(t('home.syncUnavailableHint'))).toBeTruthy()
    await fireEvent.press(syncButton)
    expect(mockNavigate).not.toHaveBeenCalled()
    expect(screen.queryByText(t('status.succeeded'))).toBeNull()
  })
})
