// Profile service module - thin wrappers from the OpenAPI schema

import type { ApiError } from '@/services/api/client'

import { apiGet, apiPut } from '@/services/api/client'

// Types from the API schema
export type ProfileUpdate = {
  display_name?: string
  sex?: 'male' | 'female' | 'other' | 'prefer_not_to_say'
  birth_date?: string
}

export type AuthenticatedUserResponse = {
  id: string
  is_new_user: boolean
  onboarding_state: string
}

// Get current user profile
export async function getProfile(): Promise<AuthenticatedUserResponse> {
  try {
    const response = await apiGet('/api/v1/profile')
    return response
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      throw error // ApiError
    }
    throw new Error('Network error fetching profile')
  }
}

// Update profile
export async function updateProfile(update: ProfileUpdate): Promise<AuthenticatedUserResponse> {
  try {
    const response = await apiPut('/api/v1/profile', update)
    return response
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      throw error // ApiError
    }
    throw new Error('Network error updating profile')
  }
}

// Get baseline health data
export async function getBaseline(): Promise<Record<string, unknown>> {
  try {
    const response = await apiGet('/api/v1/profile/baseline')
    return response
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      throw error // ApiError
    }
    throw new Error('Network error fetching baseline')
  }
}

// Update baseline health data
export async function updateBaseline(
  update: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  try {
    const response = await apiPut('/api/v1/profile/baseline', update)
    return response
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      throw error // ApiError
    }
    throw new Error('Network error updating baseline')
  }
}
