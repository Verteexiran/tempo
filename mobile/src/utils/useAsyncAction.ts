// TEMPO: useAsyncAction hook
// Runs an async function and exposes status (idle|pending|processing|succeeded|failed|retryable|cancelled|partial),
// error (ApiError|NetworkError), run, retry, cancel.
// Success is set ONLY from the resolved authoritative result.

import { useCallback, useRef, useState } from 'react'

export type AsyncStatus =
  'idle' | 'pending' | 'processing' | 'succeeded' | 'failed' | 'retryable' | 'cancelled' | 'partial'

export interface ApiError {
  code: string
  message: string
  // preserve arbitrary server error data; never log raw values
  [key: string]: unknown
}

export interface NetworkError {
  name: string
  message: string
}

export interface UseAsyncActionOptions<R> {
  /** Async function that returns the authoritative result */
  asyncFn: () => Promise<R>
  /** Called when the async operation succeeds with the authoritative result */
  onSuccess?: (result: R) => void
  /** Called when the async operation fails with an ApiError */
  onError?: (error: ApiError) => void
  /** Called when the async operation fails with a NetworkError */
  onNetworkError?: (error: NetworkError) => void
  /** Called when the operation is retried */
  onRetry?: () => void
  /** Called when the operation is cancelled */
  onCancel?: () => void
}

/**
 * Runs an async function and exposes status, error, and control methods.
 * - Status vocabulary: idle | pending | processing | succeeded | failed | retryable | cancelled | partial
 * - Success is set ONLY from the resolved authoritative result
 */
export function useAsyncAction<R>(options: UseAsyncActionOptions<R>) {
  const { asyncFn, onSuccess, onError, onNetworkError, onRetry, onCancel } = options

  const [status, setStatus] = useState<AsyncStatus>('idle')
  const [error, setError] = useState<ApiError | NetworkError | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  const lastErrorRef = useRef<ApiError | NetworkError | null>(null)

  const run = useCallback(async () => {
    if (status === 'processing') return

    setStatus('pending')
    setError(null)
    lastErrorRef.current = null

    const abortController = new AbortController()
    abortControllerRef.current = abortController

    try {
      setStatus('processing')
      const result = await asyncFn()
      setStatus('succeeded')
      onSuccess?.(result)
      return result
    } catch (err: unknown) {
      // Check if cancelled
      if (abortController.signal.aborted) {
        setStatus('cancelled')
        onCancel?.()
        return undefined
      }

      const error = err as { code?: string; message?: string; name?: string }
      lastErrorRef.current = error.code
        ? { code: error.code, message: error.message || 'Unknown error' }
        : { code: 'NETWORK_ERROR', message: error.message || 'Network error occurred' }

      // Distinguish between API errors and network errors
      if (error.code !== undefined) {
        // API-level error (server returned a response with an error code)
        const apiError: ApiError = {
          code: error.code,
          message: error.message || 'Unknown error',
        }
        setError(apiError)
        onError?.(apiError)
        setStatus('failed')
      } else {
        // Network error (no response, timeout, etc.)
        const networkError: NetworkError = {
          name: 'NetworkError',
          message: error.message || 'Network error occurred',
        }
        setError(networkError)
        onNetworkError?.(networkError)
        setStatus('failed')
      }
    } finally {
      // Only reset to idle if not already in a terminal status
      // (succeeded, failed, retryable, cancelled should persist)
      if (
        status !== 'succeeded' &&
        status !== 'failed' &&
        status !== 'retryable' &&
        status !== 'cancelled'
      ) {
        setStatus('idle')
      }
    }
  }, [asyncFn, onSuccess, onError, onNetworkError, onCancel, status])

  const retry = useCallback(() => {
    setStatus('pending')
    setError(null)
    lastErrorRef.current = null
    run()
    onRetry?.()
  }, [run, onRetry])

  const cancel = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    setStatus('cancelled')
    onCancel?.()
  }, [onCancel])

  return { status, error, run, retry, cancel }
}
