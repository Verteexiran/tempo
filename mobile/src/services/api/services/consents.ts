// Consents service module - thin wrappers from the OpenAPI schema

import type { ApiError } from '@/services/api/client'
import type { components } from '@/services/api/generated/schema'

import { apiPost, apiGet, apiPut } from '@/services/api/client'

export type ConsentType =
  | 'account_terms'
  | 'health_data'
  | 'device_data'
  | 'ai_processing'
  | 'notifications'
  | 'family_sharing'

export type ConsentStateResponse = components['schemas']['ConsentStateResponse']
export type ConsentStateEntry = components['schemas']['ConsentStateEntry']
export type ConsentBatchRequest = Omit<
  components['schemas']['ConsentBatchRequest'],
  'decisions'
> & {
  decisions: Record<
    ConsentType,
    {
      decision: 'granted' | 'revoked'
      document_version: number
      purpose: string
      scope: Record<string, unknown>
    }
  >
}

// Get current consent state
export async function getConsentState(): Promise<ConsentStateResponse> {
  try {
    const response = await apiGet<ConsentStateResponse>('/api/v1/consents')
    return response
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      throw error // ApiError
    }
    throw new Error('Network error fetching consent state')
  }
}

// Persist all A-05 decisions in one request.
export async function updateConsents(
  payload: ConsentBatchRequest,
): Promise<components['schemas']['ConsentBatchResponse']> {
  try {
    const response = await apiPut<
      components['schemas']['ConsentBatchResponse'],
      ConsentBatchRequest
    >('/api/v1/consents', payload)
    return response
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      throw error // ApiError
    }
    throw new Error('Network error updating consents')
  }
}

// Revoke a specific consent type
export async function revokeConsent(
  consentType: string,
  sourceScreenId: string,
): Promise<{ results: Record<string, string> }> {
  try {
    const response = await apiPost(`/api/v1/consents/${consentType}/revoke`, {
      source_screen_id: sourceScreenId,
    })
    return response
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      throw error // ApiError
    }
    throw new Error('Network error revoking consent')
  }
}
