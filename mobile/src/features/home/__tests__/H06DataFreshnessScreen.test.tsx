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

  it('renders unknown status and keeps sync disabled until a source is available', async () => {
    await render(<H06DataFreshnessScreen />)

    expect(screen.getByTestId('H-06')).toBeTruthy()
    expect(screen.getByTestId('navigate-P-04')).toBeTruthy()
    expect(screen.getByTestId('navigate-DVC-04')).toBeTruthy()
    expect(screen.getByTestId('navigate-P-05')).toBeTruthy()
    expect(screen.getByText(t('home.networkStatusUnknown'))).toBeTruthy()
    expect(screen.getByText(t('home.deviceStatusUnknown'))).toBeTruthy()
    expect(screen.getByText(t('home.osPermissionUnknown'))).toBeTruthy()
    expect(screen.getByTestId('last-sync-time').props.children).toBe(t('home.lastSyncUnknown'))
    expect(screen.getByTestId('sync-now')).toBeTruthy()
    expect(screen.getByTestId('sync-now')).toBeDisabled()
    expect(screen.getByText(t('home.syncUnavailableHint'))).toBeTruthy()
  })

  it('navigates to each status destination and sync history', async () => {
    await render(<H06DataFreshnessScreen />)

    expect(screen.getByText(t('home.viewSyncHistory'))).toBeTruthy()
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

  it('does not navigate or claim success when sync is unavailable', async () => {
    await render(<H06DataFreshnessScreen />)

    await fireEvent.press(screen.getByTestId('sync-now'))
    expect(mockNavigate).not.toHaveBeenCalled()
    expect(screen.queryByText(t('status.succeeded'))).toBeNull()
  })

  it('renders the data freshness title', async () => {
    await render(<H06DataFreshnessScreen />)

    expect(screen.getByText(t('home.dataFreshnessTitle'))).toBeTruthy()
  })

  it('renders sync unavailable hint when no data', async () => {
    await render(<H06DataFreshnessScreen />)

    expect(screen.getByText(t('home.syncUnavailableHint'))).toBeTruthy()
  })
})
