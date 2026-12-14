// Auth service module - thin wrappers from the OpenAPI schema
// These are pure functions, no UI, typed from the API schema

import * as Crypto from 'expo-crypto'
import Constants from 'expo-constants'
import * as SecureStore from 'expo-secure-store'

import type { ApiError } from '@/services/api/client'

import { apiPost, apiGet, apiPatch, apiDelete } from '@/services/api/client'
import { secureStorage } from '@/services/secureStorage'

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

export type DeviceInfo = {
  device_id: string
  device_name: string
  platform: 'android' | 'ios'
}

const INSTALL_ID_KEY = 'tempo_install_id'

let installIdCache: string | null = null

async function getOrCreateInstallId(): Promise<string> {
  if (installIdCache) return installIdCache
  const stored = await SecureStore.getItemAsync(INSTALL_ID_KEY)
  if (stored) {
    installIdCache = stored
    return stored
  }
  const generated = Crypto.randomUUID()
  await SecureStore.setItemAsync(INSTALL_ID_KEY, generated)
  installIdCache = generated
  return generated
}

export function getDeviceName(): string {
  const expoConfig = Constants.expoConfig
  const name = (expoConfig?.name as string | undefined) || 'TEMPO'
  const version = (expoConfig?.version as string | undefined) || '1.0.0'
  const platform = (Constants.platform as string | undefined) || 'android'
  return `${name} ${version} (${platform})`
}

export async function getDeviceInfo(): Promise<DeviceInfo> {
  const platform = (Constants.platform as 'android' | 'ios' | undefined) || 'android'
  return {
    device_id: await getOrCreateInstallId(),
    device_name: getDeviceName(),
    platform,
  }
}

// Request OTP for phone verification
export async function requestOtp({
  phone,
  intent,
}: {
  phone: string
  intent: 'signup' | 'login'
}): Promise<{ cooldown_seconds: number; expires_in_seconds: number }> {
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

// Verify OTP code and create/recover the user session
export async function verifyOtp({
  phone,
  code,
}: {
  phone: string
  code: string
}): Promise<OTVerifyResponse> {
  try {
    const device = await getDeviceInfo()
    const response = await apiPost('/api/v1/auth/otp/verify', { phone, code, device })
    return response
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      throw error // ApiError
    }
    throw new Error('Network error verifying OTP')
  }
}

// Refresh access token using refresh token and persist new tokens
export async function refreshSession(): Promise<{
  access_token: string
  expires_in: number
  refresh_token: string
}> {
  try {
    const refreshToken = secureStorage.getRefreshToken()
    if (!refreshToken) throw new Error('No refresh token available')
    const response = await apiPost('/api/v1/auth/refresh', {
      refresh_token: refreshToken,
    })
    const data = response as { access_token: string; refresh_token: string; expires_in: number }
    await secureStorage.signIn(data.access_token, data.refresh_token)
    return data
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      throw error // ApiError
    }
    throw new Error('Network error refreshing session')
  }
}

// Log out the current user and clear the session
export async function logout(): Promise<{ detail: string }> {
  try {
    const response = await apiPost('/api/v1/auth/logout', {})
    await secureStorage.signOut()
    return response
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      throw error // ApiError
    }
    throw new Error('Network error logging out')
  }
}
