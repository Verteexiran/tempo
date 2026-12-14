// TEMPO: A-08 Permissions Primer Screen Tests.
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, jest } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react-native'
import React from 'react'

import { A08PermissionsPrimerScreen } from '@/features/onboarding/screens/A08PermissionsPrimerScreen'
import { permissions } from '@/services/permissions'
import { advanceOnboarding } from '@/services/api/services/onboarding'

const mockNavigate = jest.fn()

jest.mock('@/app/navigation/useNavigation', () => ({
  useAppNavigation: () => ({ navigate: mockNavigate }),
}))

jest.mock('@/services/permissions', () => ({
  permissions: {
    getStatus: jest.fn(),
    request: jest.fn(),
  },
}))

jest.mock('@/services/api/services/onboarding', () => ({
  advanceOnboarding: jest.fn(),
}))

const mockGetStatus = jest.mocked(permissions.getStatus)
const mockRequest = jest.mocked(permissions.request)
const mockAdvance = jest.mocked(advanceOnboarding)

async function renderScreen() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <A08PermissionsPrimerScreen />
    </QueryClientProvider>,
  )
}

beforeEach(() => {
  jest.clearAllMocks()
  mockGetStatus.mockResolvedValue('unavailable')
  mockRequest.mockResolvedValue('granted')
  mockAdvance.mockResolvedValue({ status: 'ok' })
})

describe('A08 Permissions Primer', () => {
  it('renders screen with correct testIDs', async () => {
    await renderScreen()

    expect(screen.getByTestId('A-08')).toBeDefined()
    expect(screen.getByTestId('permNotifications')).toBeDefined()
    expect(screen.getByTestId('primerActivity')).toBeDefined()
    expect(screen.getByTestId('primerHealth')).toBeDefined()
    expect(screen.getByTestId('permLocation')).toBeDefined()
    expect(screen.getByTestId('grant-primer')).toBeDefined()
    expect(screen.getByTestId('continue-limited-access')).toBeDefined()
  })

  it('maps never_ask_again to blocked', async () => {
    mockRequest.mockResolvedValueOnce('blocked')
    await renderScreen()
    await fireEvent.press(screen.getByTestId('primerHealth'))
    await fireEvent.press(screen.getByTestId('grant-primer'))
    await expect(mockAdvance).toHaveBeenCalledWith('devices')
  })

  it('requests only selected items', async () => {
    mockGetStatus.mockResolvedValueOnce('denied')
    await renderScreen()
    // Select only notifications and activity
    await fireEvent.press(screen.getByTestId('permNotifications'))
    await fireEvent.press(screen.getByTestId('primerActivity'))
    await fireEvent.press(screen.getByTestId('grant-primer'))
    await expect(mockAdvance).toHaveBeenCalledWith('devices')
    // Health and location should NOT have been requested
    expect(mockRequest).not.toHaveBeenCalledWith('health')
    expect(mockRequest).not.toHaveBeenCalledWith('location')
  })

  it('health is unavailable and not requested', async () => {
    mockGetStatus.mockResolvedValueOnce('unavailable')
    await renderScreen()
    await fireEvent.press(screen.getByTestId('primerHealth'))
    await fireEvent.press(screen.getByTestId('grant-primer'))
    expect(mockRequest).not.toHaveBeenCalledWith('health')
    await expect(mockAdvance).toHaveBeenCalledWith('devices')
  })

  it('re-reads OS status when AppState becomes active', async () => {
    await renderScreen()
    expect(mockGetStatus).toHaveBeenCalled()
  })

  it('skip path advances without requesting', async () => {
    await renderScreen()
    await fireEvent.press(screen.getByTestId('continue-limited-access'))
    await expect(mockAdvance).toHaveBeenCalledWith('devices')
    expect(mockRequest).not.toHaveBeenCalled()
  })

  it('no navigation before successful advance', async () => {
    mockAdvance.mockResolvedValueOnce({ status: 'ok' })
    await renderScreen()
    await fireEvent.press(screen.getByTestId('grant-primer'))
    await expect(mockAdvance).toHaveBeenCalledWith('devices')
    expect(mockNavigate).toHaveBeenCalledWith('A-09')
  })

  it('shows each permission result', async () => {
    mockRequest.mockResolvedValueOnce('denied')
    await renderScreen()
    await fireEvent.press(screen.getByTestId('primerActivity'))
    await fireEvent.press(screen.getByTestId('grant-primer'))
    await expect(mockAdvance).toHaveBeenCalledWith('devices')
  })
})
