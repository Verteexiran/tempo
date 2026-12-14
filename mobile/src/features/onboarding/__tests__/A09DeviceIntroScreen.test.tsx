// TEMPO: A-09 Device Connection Introduction Screen Tests.
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, jest } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react-native'
import React from 'react'

import { A09DeviceIntroScreen } from '@/features/onboarding/screens/A09DeviceIntroScreen'
import { advanceOnboarding } from '@/services/api/services/onboarding'

jest.mock('lucide-react-native', () => ({
  Phone: () => null,
  Watch: () => null,
  Plus: () => null,
  ChevronRight: () => null,
}))

const mockNavigate = jest.fn()

jest.mock('@/app/navigation/useNavigation', () => ({
  useAppNavigation: () => ({ navigate: mockNavigate }),
}))

jest.mock('@/services/api/services/onboarding', () => ({
  advanceOnboarding: jest.fn(),
}))

const mockAdvance = jest.mocked(advanceOnboarding)

async function renderScreen() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <A09DeviceIntroScreen />
    </QueryClientProvider>,
  )
}

beforeEach(() => {
  jest.clearAllMocks()
  mockAdvance.mockResolvedValue({ state: 'readiness' })
})

describe('A09 Device Intro', () => {
  it('renders screen with correct testIDs', async () => {
    await renderScreen()

    expect(screen.getByTestId('A-09')).toBeDefined()
    expect(screen.getByTestId('dvc-03-row')).toBeDefined()
    expect(screen.getByTestId('dvc-01-wearable-row')).toBeDefined()
    expect(screen.getByTestId('dvc-01-add-row')).toBeDefined()
    expect(screen.getByTestId('continue-without-device')).toBeDefined()
    expect(screen.getByTestId('a09-not-connected')).toBeDefined()
  })

  it('phone health platform row navigates to DVC-03', async () => {
    await renderScreen()
    await fireEvent.press(screen.getByTestId('dvc-03-row'))
    expect(mockNavigate).toHaveBeenCalledWith('DVC-03')
  })

  it('wearable row navigates to DVC-01', async () => {
    await renderScreen()
    await fireEvent.press(screen.getByTestId('dvc-01-wearable-row'))
    expect(mockNavigate).toHaveBeenCalledWith('DVC-01')
  })

  it('add device row navigates to DVC-01', async () => {
    await renderScreen()
    await fireEvent.press(screen.getByTestId('dvc-01-add-row'))
    expect(mockNavigate).toHaveBeenCalledWith('DVC-01')
  })

  it('continue without device advances onboarding to readiness then navigates to A-10', async () => {
    await renderScreen()
    await fireEvent.press(screen.getByTestId('continue-without-device'))
    await expect(mockAdvance).toHaveBeenCalledWith('readiness')
    expect(mockNavigate).toHaveBeenCalledWith('A-10')
  })

  it('does not navigate when advance onboarding fails', async () => {
    mockAdvance.mockRejectedValueOnce(new Error('advance failed'))
    await renderScreen()
    await fireEvent.press(screen.getByTestId('continue-without-device'))
    await expect(mockAdvance).toHaveBeenCalledWith('readiness')
    expect(mockNavigate).not.toHaveBeenCalledWith('A-10')
    expect(screen.getByTestId('a09-error')).toBeDefined()
  })
})
