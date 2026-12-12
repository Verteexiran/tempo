// Consents service module - thin wrappers from the OpenAPI schema

import type { ApiError } from '@/services/api/client'

import { apiPost, apiGet, apiPatch } from '@/services/api/client'

// Types from the API schema
export type ConsentStateEntry = {
  decision: 'granted' | 'revoked'
  document_version: number
  purpose: string
  scope: Record<string, unknown>
  source_screen_id: string
}

export type ConsentStateResponse = {
  state: Record<string, ConsentStateEntry>
  documents: Array<{
    content_hash: string
    effective_from: string
    is_placeholder: boolean
    locale: string
    type: string
    version: number
  }>
}

// Get current consent state
export async function getConsentState(): Promise<ConsentStateResponse> {
  try {
    const response = await apiGet('/api/v1/consents')
    return response
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      throw error // ApiError
    }
    throw new Error('Network error fetching consent state')
  }
}

// Update consent decision
export async function updateConsent(
  consentType: string,
  decision: 'granted' | 'revoked',
  documentVersion: number,
  purpose: string,
  scope: Record<string, unknown>,
  sourceScreenId: string,
): Promise<ConsentStateResponse> {
  try {
    const response = await apiPatch('/api/v1/consents', {
      decisions: {
        [consentType]: {
          decision,
          document_version: documentVersion,
          purpose,
          scope,
        },
      },
      source_screen_id: sourceScreenId,
    })
    return response
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      throw error // ApiError
    }
    throw new Error('Network error updating consent')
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
