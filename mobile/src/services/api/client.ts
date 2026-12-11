import Constants from 'expo-constants'

import { secureStorage } from '../secureStorage'
import { useSessionStore } from '../../features/auth/store/sessionStore'

export interface ApiError {
  code: string
  status: number
  detail: string
  fieldErrors?: Record<string, string[]>
  retryAfterSeconds?: number
  requestId: string
}

export interface NetworkError {
  name: 'NetworkError'
  message: string
  retryable: true
}

export interface FetchOptions extends RequestInit {
  idempotencyKey?: string
  skipAuthRetry?: boolean
}

const configUrl = Constants.expoConfig?.extra?.EXPO_PUBLIC_API_URL
const BASE_URL =
  (configUrl as string | undefined) || process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:8000'
let requestCounter = 0
let refreshPromise: Promise<boolean> | null = null

function requestId(): string {
  requestCounter += 1
  return `tempo-${Date.now()}-${requestCounter}`
}

function normalizeProblem(status: number, body: unknown, id: string): ApiError {
  const record = typeof body === 'object' && body !== null ? (body as Record<string, unknown>) : {}
  const detail = typeof record.detail === 'string' ? record.detail : 'Unknown error'
  return {
    code: typeof record.code === 'string' ? record.code : 'unknown_error',
    status,
    detail,
    fieldErrors:
      typeof record.fieldErrors === 'object' && record.fieldErrors !== null
        ? (record.fieldErrors as Record<string, string[]>)
        : undefined,
    retryAfterSeconds:
      typeof record.retryAfterSeconds === 'number'
        ? record.retryAfterSeconds
        : typeof record.retry_after_seconds === 'number'
          ? record.retry_after_seconds
          : undefined,
    requestId: id,
  }
}

async function refreshAccessToken(): Promise<boolean> {
  if (refreshPromise) return refreshPromise
  refreshPromise = (async () => {
    const refreshToken = secureStorage.getRefreshToken()
    if (!refreshToken) {
      await useSessionStore.getState().signOut()
      return false
    }
    try {
      const response = await fetch(`${BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      })
      if (!response.ok) throw new Error('refresh failed')
      const body = (await response.json()) as { accessToken: string; refreshToken?: string }
      await useSessionStore.getState().signIn(body.accessToken, body.refreshToken || refreshToken)
      return true
    } catch {
      await useSessionStore.getState().signOut()
      return false
    } finally {
      refreshPromise = null
    }
  })()
  return refreshPromise
}

export async function apiFetch(
  input: RequestInfo | URL,
  options: FetchOptions = {},
): Promise<Response> {
  const id = requestId()
  const headers = new Headers(options.headers)
  headers.set('X-Request-ID', id)
  headers.set('Accept', 'application/json')
  if (options.idempotencyKey) headers.set('Idempotency-Key', options.idempotencyKey)
  if (options.body && !(options.body instanceof FormData))
    headers.set('Content-Type', 'application/json')

  const accessToken = secureStorage.getAccessToken()
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`)

  const url =
    typeof input === 'string' && /^https?:\/\//.test(input) ? input : `${BASE_URL}${String(input)}`
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 15_000)
  try {
    let response = await fetch(url, { ...options, headers, signal: controller.signal })
    if (response.status === 401 && !options.skipAuthRetry) {
      const refreshed = await refreshAccessToken()
      if (refreshed) {
        const retryHeaders = new Headers(headers)
        const retryToken = secureStorage.getAccessToken()
        if (retryToken) retryHeaders.set('Authorization', `Bearer ${retryToken}`)
        response = await fetch(url, {
          ...options,
          headers: retryHeaders,
          signal: controller.signal,
        })
      }
    }
    if (!response.ok) {
      let body: unknown
      try {
        body = await response.json()
      } catch {
        body = null
      }
      throw normalizeProblem(response.status, body, id)
    }
    return response
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw {
        name: 'NetworkError',
        message: 'Request timed out',
        retryable: true,
      } satisfies NetworkError
    }
    if (error && typeof error === 'object' && 'status' in error) throw error
    throw {
      name: 'NetworkError',
      message: 'Network unavailable',
      retryable: true,
    } satisfies NetworkError
  } finally {
    clearTimeout(timeout)
  }
}

async function json<T>(response: Promise<Response>): Promise<T> {
  const resolved = await response
  if (resolved.status === 204) return undefined as T
  return resolved.json() as Promise<T>
}

export function apiGet<T = never>(input: string, options?: FetchOptions): Promise<T> {
  return json<T>(apiFetch(input, { ...options, method: 'GET' }))
}

export function apiPost<T = never, B = unknown>(
  input: string,
  body: B,
  options?: FetchOptions,
): Promise<T> {
  return json<T>(apiFetch(input, { ...options, method: 'POST', body: JSON.stringify(body) }))
}

export function apiPut<T = never, B = unknown>(
  input: string,
  body: B,
  options?: FetchOptions,
): Promise<T> {
  return json<T>(apiFetch(input, { ...options, method: 'PUT', body: JSON.stringify(body) }))
}

export function apiPatch<T = never, B = unknown>(
  input: string,
  body: B,
  options?: FetchOptions,
): Promise<T> {
  return json<T>(apiFetch(input, { ...options, method: 'PATCH', body: JSON.stringify(body) }))
}

export function apiDelete<T = never>(input: string, options?: FetchOptions): Promise<T> {
  return json<T>(apiFetch(input, { ...options, method: 'DELETE' }))
}
