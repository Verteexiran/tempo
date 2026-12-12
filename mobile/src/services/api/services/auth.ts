// Auth service module - thin wrappers from the OpenAPI schema
// These are pure functions, no UI, typed from the API schema

import type { ApiError } from '@/services/api/client'

import { apiPost, apiGet, apiPatch, apiDelete } from '@/services/api/client'

// Types from the API schema
export type OTPRequest = {
  intent: 'signup' | 'login'
  phone: string
}

export type OTPVerify = {
  code: string
  device: {
    device_id: string
    device_name: string
    platform: string
  }
  phone: string
}

export type OTVerifyResponse = {
  access_token: string
  expires_in: number
  refresh_token: string
  user: {
    id: string
    is_new_user: boolean
    onboarding_state: string
  }
}

// Request OTP for phone verification
export async function requestOTP(
  phone: string,
  intent: 'signup' | 'login',
): Promise<{ cooldown_seconds: number; expires_in_seconds: number }> {
  try {
    const response = await apiPost('/api/v1/auth/otp/request', { phone, intent })
    return response
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      throw error // ApiError
    }
    throw new Error('Network error requesting OTP')
  }
}

// Verify OTP code
export async function verifyOTP(
  phone: string,
  code: string,
  device: { device_id: string; device_name: string; platform: string },
): Promise<OTVerifyResponse> {
  try {
    const response = await apiPost('/api/v1/auth/otp/verify', { phone, code, device })
    return response
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      throw error // ApiError
    }
    throw new Error('Network error verifying OTP')
  }
}

// Refresh access token using refresh token
export async function refreshAccessToken(
  refreshToken: string,
): Promise<{ access_token: string; expires_in: number; refresh_token: string }> {
  try {
    const response = await apiPost('/api/v1/auth/refresh', { refresh_token: refreshToken })
    return response
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      throw error // ApiError
    }
    throw new Error('Network error refreshing token')
  }
}

// Log out the current user
export async function logout(): Promise<{ detail: string }> {
  try {
    const response = await apiPost('/api/v1/auth/logout', {})
    return response
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      throw error // ApiError
    }
    throw new Error('Network error logging out')
  }
}
