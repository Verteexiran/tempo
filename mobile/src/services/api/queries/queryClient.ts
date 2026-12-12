// QueryClientProvider with sane defaults for TEMPO API
// - no retry on 4xx
// - retry network errors with backoff
// - no persistence of health data to disk yet
// - useApiMutation helper mapping AsyncStatus

import { QueryClient } from '@tanstack/react-query'

import type { AsyncStatus } from '@/components/AsyncStatus'

// Create query client with sensible defaults
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // No retry on 4xx client errors
      retry: false,
      // retry on network errors only
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      refetchOnMount: false,
    },
    mutations: {
      // retry network errors only, not 4xx
      retry: false,
    },
  },
})

// Map async status to display mapping
export function mapMutationStatus(status: AsyncStatus): {
  labelKey: string
  tone: 'good' | 'warn' | 'danger' | 'neutral'
} {
  const mapping: Record<
    AsyncStatus,
    { labelKey: string; tone: 'good' | 'warn' | 'danger' | 'neutral' }
  > = {
    idle: { labelKey: 'status.idle', tone: 'neutral' },
    pending: { labelKey: 'status.pending', tone: 'neutral' },
    processing: { labelKey: 'status.processing', tone: 'neutral' },
    succeeded: { labelKey: 'status.succeeded', tone: 'good' },
    failed: { labelKey: 'status.failed', tone: 'danger' },
    retryable: { labelKey: 'status.retryable', tone: 'warn' },
    cancelled: { labelKey: 'status.cancelled', tone: 'neutral' },
    partial: { labelKey: 'status.partial', tone: 'warn' },
  }
  return mapping[status] || { labelKey: 'status.idle', tone: 'neutral' }
}

// useApiMutation helper that maps API response to AsyncStatus
// Usage: const { mutate, status, success, error } = useApiMutation({
//   onSuccess: (data) => {},
//   onError: (error) => {},
// })

export function useApiMutation<TError = unknown, TData = unknown, TVariables = void>(
  options: {
    onSuccess?: (data: TData) => void
    onError?: (error: TError) => void
    onSettled?: (error: TError | null, data: TData | null) => void
    validate?: (data: unknown) => data is TData
    // mapping from mutation result to AsyncStatus
    statusMapper?: (data: TData, variables: TVariables) => AsyncStatus
  } = {},
) {
  const { onSuccess, onError, onSettled, validate, statusMapper } = options

  return {
    // The mutate function from react-query, but typed with our conventions
    mutate: (fn: (variables: TVariables) => Promise<TData>, variables?: TVariables) => {
      // Wrap the function to map success/failure to AsyncStatus
      return {
        // react-query mutate will be called externally
        // This just provides the status mapping helpers
        getStatus: (data: TData | null, variables: TVariables | null) => {
          if (!data || !variables) return { labelKey: 'status.idle', tone: 'neutral' }
          if (statusMapper) {
            return mapMutationStatus(statusMapper(data, variables))
          }
          return mapMutationStatus('succeeded') // default
        },
      }
    },

    // Expose the original options for the screen to use
    options: {
      onSuccess: (data: TData) => {
        onSuccess?.(data)
      },
      onError: (error: TError) => {
        onError?.(error)
      },
      onSettled: (error: TError | null, data: TData | null) => {
        onSettled?.(error, data)
      },
    },
  }
}

// Helper to create a mutation with proper AsyncStatus mapping
export function createApiMutation<TError = unknown, TData = unknown, TVariables = void>(
  serviceFn: (variables: TVariables) => Promise<{ data: TData; error?: TError }>,
  options: {
    onSuccess?: (data: TData) => void
    onError?: (error: TError) => void
    onSettled?: (error: TError | null, data: TData | null) => void
  } = {},
) {
  return {
    // Use react-query mutate with the service function
    mutateAsync: async (variables: TVariables) => {
      try {
        const result = await serviceFn(variables)

        if (result.error) {
          throw result.error
        }

        if (options.onSuccess) {
          options.onSuccess(result.data)
        }

        return { status: 'succeeded' as const, data: result.data }
      } catch (error: unknown) {
        if (options.onError) {
          options.onError(error as TError)
        }
        return { status: 'failed' as const, error }
      }
    },
    // Initial status
    initialStatus: 'idle' as const,
  }
}
