import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, jest } from '@jest/globals'
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import React from 'react'

import { A05ConsentsScreen } from '../A05ConsentsScreen'

import type { ConsentStateResponse } from '@/services/api/services/consents'

import { getConsentState, updateConsents } from '@/services/api/services/consents'
import { advanceOnboarding } from '@/services/api/services/onboarding'
import { t } from '@/i18n'

const mockNavigate = jest.fn()

jest.mock('@/app/navigation/useNavigation', () => ({
  useAppNavigation: () => ({ navigate: mockNavigate }),
}))

jest.mock('@/services/api/services/consents', () => ({
  getConsentState: jest.fn(),
  updateConsents: jest.fn(),
  revokeConsent: jest.fn(),
}))

jest.mock('@/services/api/services/onboarding', () => ({
  advanceOnboarding: jest.fn(),
  getOnboardingState: jest.fn(),
  checkInitialData: jest.fn(),
}))

const consentTypes = [
  'account_terms',
  'health_data',
  'device_data',
  'ai_processing',
  'notifications',
  'family_sharing',
] as const

function consentState(state: ConsentStateResponse['state'] = {}): ConsentStateResponse {
  return {
    state,
    documents: consentTypes.map((type) => ({
      type,
      version: 3,
      content_hash: `hash-${type}`,
      effective_from: '2026-01-01T00:00:00Z',
      is_placeholder: true,
      locale: 'fa',
    })),
  }
}

async function renderScreen() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <A05ConsentsScreen />
    </QueryClientProvider>,
  )
}

describe('A05ConsentsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    jest.mocked(getConsentState).mockResolvedValue(consentState())
    jest.mocked(updateConsents).mockResolvedValue({ results: {} })
    jest.mocked(advanceOnboarding).mockResolvedValue({ state: 'profile' })
  })

  it('requires account terms before saving', async () => {
    await renderScreen()
    await waitFor(() => expect(screen.getByTestId('consent-account-terms')).toBeTruthy())

    await fireEvent.press(screen.getByTestId('save-consents'))

    expect(screen.getByText(t('a05.requiredTermsError'))).toBeTruthy()
    expect(updateConsents).not.toHaveBeenCalled()
    expect(advanceOnboarding).not.toHaveBeenCalled()
    expect(mockNavigate).not.toHaveBeenCalled()
  })

  it('starts every optional consent toggle off', async () => {
    await renderScreen()
    await waitFor(() => expect(screen.getByTestId('consent-health_data')).toBeTruthy())

    for (const type of consentTypes.slice(1)) {
      expect(screen.getByTestId(`consent-${type}`).props.accessibilityState.checked).toBe(false)
    }
  })

  it('prefills choices from the consent state response', async () => {
    jest.mocked(getConsentState).mockResolvedValue(
      consentState({
        account_terms: {
          decision: 'granted',
          document_version: 2,
          purpose: 'required',
          source_screen_id: 'A-05',
        },
        health_data: {
          decision: 'granted',
          document_version: 2,
          purpose: 'health_data',
          source_screen_id: 'P-04',
        },
        ai_processing: {
          decision: 'revoked',
          document_version: 2,
          purpose: 'ai_processing',
          source_screen_id: 'A-05',
        },
      }),
    )
    await renderScreen()
    await waitFor(() =>
      expect(screen.getByTestId('consent-account-terms').props.accessibilityState.checked).toBe(
        true,
      ),
    )

    expect(screen.getByTestId('consent-health_data').props.accessibilityState.checked).toBe(true)
    expect(screen.getByTestId('consent-ai_processing').props.accessibilityState.checked).toBe(false)
    expect(screen.getByTestId('consent-family_sharing').props.accessibilityState.checked).toBe(
      false,
    )
  })

  it('sends one complete versioned batch with the A-05 source', async () => {
    await renderScreen()
    await waitFor(() => expect(screen.getByTestId('consent-account-terms')).toBeTruthy())
    await fireEvent.press(screen.getByTestId('consent-account-terms'))
    await fireEvent.press(screen.getByTestId('consent-health_data'))
    await fireEvent.press(screen.getByTestId('save-consents'))

    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('A-06'))
    expect(updateConsents).toHaveBeenCalledTimes(1)
    expect(updateConsents).toHaveBeenCalledWith({
      source_screen_id: 'A-05',
      decisions: {
        account_terms: {
          decision: 'granted',
          document_version: 3,
          purpose: 'required',
          scope: {},
        },
        health_data: {
          decision: 'granted',
          document_version: 3,
          purpose: 'health_data',
          scope: {},
        },
        device_data: {
          decision: 'revoked',
          document_version: 3,
          purpose: 'device_data',
          scope: {},
        },
        ai_processing: {
          decision: 'revoked',
          document_version: 3,
          purpose: 'ai_processing',
          scope: {},
        },
        notifications: {
          decision: 'revoked',
          document_version: 3,
          purpose: 'notifications',
          scope: {},
        },
        family_sharing: {
          decision: 'revoked',
          document_version: 3,
          purpose: 'family_sharing',
          scope: {},
        },
      },
    })
  })

  it('shows a save error and retries the failed request', async () => {
    jest
      .mocked(updateConsents)
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce({ results: {} })
    await renderScreen()
    await waitFor(() => expect(screen.getByTestId('consent-account-terms')).toBeTruthy())
    await fireEvent.press(screen.getByTestId('consent-account-terms'))
    await fireEvent.press(screen.getByTestId('save-consents'))

    await waitFor(() => expect(screen.getByText(t('a05.consentSaveError'))).toBeTruthy())
    expect(mockNavigate).not.toHaveBeenCalled()
    await fireEvent.press(screen.getByTestId('retry-save-consents'))

    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('A-06'))
    expect(updateConsents).toHaveBeenCalledTimes(2)
  })

  it('advances and navigates only after consent save succeeds', async () => {
    let resolveSave: () => void = () => undefined
    let resolveAdvance: () => void = () => undefined
    jest.mocked(updateConsents).mockReturnValue(
      new Promise((resolve) => {
        resolveSave = () => resolve({ results: {} })
      }),
    )
    jest.mocked(advanceOnboarding).mockReturnValue(
      new Promise((resolve) => {
        resolveAdvance = () => resolve({ state: 'profile' })
      }),
    )
    await renderScreen()
    await waitFor(() => expect(screen.getByTestId('consent-account-terms')).toBeTruthy())
    await fireEvent.press(screen.getByTestId('consent-account-terms'))
    await fireEvent.press(screen.getByTestId('save-consents'))

    expect(advanceOnboarding).not.toHaveBeenCalled()
    expect(mockNavigate).not.toHaveBeenCalled()

    resolveSave()
    await waitFor(() => expect(advanceOnboarding).toHaveBeenCalledWith('profile'))
    expect(mockNavigate).not.toHaveBeenCalled()

    resolveAdvance()
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('A-06'))
  })
})
