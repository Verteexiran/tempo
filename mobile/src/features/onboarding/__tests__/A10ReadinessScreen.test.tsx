// TEMPO: A-10 Initial Data Readiness Check Screen Tests.
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, jest } from '@jest/globals'
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import React from 'react'

import { A10ReadinessScreen } from '@/features/onboarding/screens/A10ReadinessScreen'
import { checkInitialData } from '@/services/api/services/onboarding'
import { getConsentState } from '@/services/api/services/consents'
import { getMeasurements, type MeasurementResponse } from '@/services/api/services/measurements'
import { getMetricFreshness } from '@/services/api/services/health'
import { permissions } from '@/services/permissions'

const mockNavigate = jest.fn()

jest.mock('@/app/navigation/useNavigation', () => ({
  useAppNavigation: () => ({ navigate: mockNavigate }),
}))

jest.mock('@/services/api/services/measurements', () => ({ getMeasurements: jest.fn() }))
jest.mock('@/services/api/services/consents', () => ({ getConsentState: jest.fn() }))
jest.mock('@/services/api/services/onboarding', () => ({ checkInitialData: jest.fn() }))
jest.mock('@/services/api/services/health', () => ({ getMetricFreshness: jest.fn() }))
jest.mock('@/services/permissions', () => ({ permissions: { getStatus: jest.fn() } }))

const mockGetMeasurements = jest.mocked(getMeasurements)
const mockGetConsentState = jest.mocked(getConsentState)
const mockCheckInitialData = jest.mocked(checkInitialData)
const mockGetMetricFreshness = jest.mocked(getMetricFreshness)
const mockGetStatus = jest.mocked(permissions.getStatus)

async function renderScreen() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <A10ReadinessScreen />
    </QueryClientProvider>,
  )
}

const defaultConsent = {
  state: {
    health_data: {
      decision: 'granted' as const,
      document_version: 1,
      purpose: 'health data',
      scope: {},
      source_screen_id: 'A-05',
    },
  },
}

beforeEach(() => {
  jest.clearAllMocks()
  mockGetMeasurements.mockResolvedValue({ items: [], next_cursor: null })
  mockGetConsentState.mockResolvedValue(defaultConsent)
  mockGetStatus.mockResolvedValue('granted')
  mockGetMetricFreshness.mockResolvedValue({
    metric: 'blood_glucose',
    freshness: 'fresh',
    source_id: 'src-1',
    last_observed_at: '2026-01-01T00:00:00Z',
    last_received_at: '2026-01-01T00:00:00Z',
    quality: 'valid',
    source_type: 'manual',
    threshold_seconds: 3600,
  })
  mockCheckInitialData.mockResolvedValue({ ready: true })
})

describe('A10 Readiness Check', () => {
  it('renders screen with correct testIDs', async () => {
    await renderScreen()
    await waitFor(() => expect(screen.getByTestId('A-10')).toBeDefined())
    expect(screen.getByTestId('checkSource')).toBeDefined()
    expect(screen.getByTestId('checkPermission')).toBeDefined()
    expect(screen.getByTestId('checkQuality')).toBeDefined()
    expect(screen.getByTestId('check-initial-data')).toBeDefined()
    expect(screen.getByTestId('continue-insufficient')).toBeDefined()
  })

  it('empty data: source missing and no-score notice shown', async () => {
    mockGetMeasurements.mockResolvedValue({ items: [], next_cursor: null })
    mockCheckInitialData.mockResolvedValue({ ready: false })
    await renderScreen()
    await waitFor(() => expect(screen.getByTestId('checkSource-value')).toBeDefined())
    expect(screen.getByTestId('checkSource-value').props.children).toContain('ثبت نشده')
    expect(screen.getByTestId('no-score-notice')).toBeDefined()
    expect(screen.queryByTestId('a10-ready-title')).toBeNull()
  })
  it('stale data: quality stale, not ready', async () => {
    mockGetMeasurements.mockResolvedValue({
      items: [
        {
          metric_type: 'blood_glucose',
          unit: 'mg/dL',
          observed_at: '2026-01-01T00:00:00Z',
        } as MeasurementResponse,
      ],
      next_cursor: null,
    })
    mockGetMetricFreshness.mockResolvedValue({
      metric: 'blood_glucose',
      freshness: 'stale',
      source_id: 'src-1',
      last_observed_at: '2026-01-01T00:00:00Z',
      last_received_at: '2026-01-01T00:00:00Z',
      quality: 'valid',
      source_type: 'manual',
      threshold_seconds: 3600,
    })
    mockCheckInitialData.mockResolvedValue({ ready: false })
    await renderScreen()
    await waitFor(() => expect(screen.getByTestId('checkQuality-value')).toBeDefined())
    expect(screen.getByTestId('checkQuality-value').props.children).toContain('قدیمی')
    expect(screen.getByTestId('no-score-notice')).toBeDefined()
  })

  it('fresh data: all indicators ok and ready notice shown', async () => {
    mockGetMeasurements.mockResolvedValue({
      items: [
        {
          metric_type: 'blood_glucose',
          unit: 'mg/dL',
          observed_at: '2026-01-01T00:00:00Z',
        } as MeasurementResponse,
      ],
      next_cursor: null,
    })
    mockCheckInitialData.mockResolvedValue({ ready: true })
    await renderScreen()
    await waitFor(() => expect(screen.getByTestId('checkQuality-value')).toBeDefined())
    expect(screen.getByTestId('checkSource-value').props.children).toContain('موجود')
    expect(screen.getByTestId('checkPermission-value').props.children).toContain('فعال')
    expect(screen.getByTestId('checkQuality-value').props.children).toContain('تأیید شده')
    expect(screen.getByTestId('a10-ready-title')).toBeDefined()
    expect(screen.queryByTestId('no-score-notice')).toBeNull()
  })

  it('permission denied: permission indicator not active', async () => {
    mockGetStatus.mockResolvedValue('denied')
    mockCheckInitialData.mockResolvedValue({ ready: false })
    await renderScreen()
    await waitFor(() => expect(screen.getByTestId('checkPermission-value')).toBeDefined())
    expect(screen.getByTestId('checkPermission-value').props.children).toContain('نیست')
    expect(screen.getByTestId('no-score-notice')).toBeDefined()
  })

  it('check-initial-data failure shows error and retry button', async () => {
    mockCheckInitialData.mockRejectedValue(new Error('service down'))
    await renderScreen()
    await waitFor(() => expect(screen.getByTestId('a10-error')).toBeDefined())
    expect(screen.getByTestId('check-initial-data')).toBeDefined()
    expect(screen.getByTestId('retry-check-initial-data')).toBeDefined()
    expect(screen.getByTestId('check-initial-data')).toBeDefined()
  })

  it('retry re-runs check-initial-data after failure', async () => {
    mockCheckInitialData
      .mockRejectedValueOnce(new Error('down'))
      .mockResolvedValueOnce({ ready: true })
    await renderScreen()
    await waitFor(() => expect(screen.getByTestId('a10-error')).toBeDefined())
    await fireEvent.press(screen.getByTestId('retry-check-initial-data'))
    await waitFor(() => expect(screen.getByTestId('a10-ready-title')).toBeDefined())
    expect(mockCheckInitialData).toHaveBeenCalledTimes(2)
  })

  it('continue with insufficient data navigates to A-11', async () => {
    mockCheckInitialData.mockResolvedValue({ ready: false })
    await renderScreen()
    await waitFor(() => expect(screen.getByTestId('continue-insufficient')).toBeDefined())
    await fireEvent.press(screen.getByTestId('continue-insufficient'))
    expect(mockNavigate).toHaveBeenCalledWith('A-11')
  })
})
