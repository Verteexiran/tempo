// TEMPO: useAsyncAction

import { useCallback, useEffect, useRef, useState } from 'react'

export type AsyncStatus =
  'idle' | 'pending' | 'processing' | 'succeeded' | 'failed' | 'retryable' | 'cancelled' | 'partial'

export interface AsyncFailure {
  code: string
  message: string
  retryable: boolean
  status?: number
  fieldErrors?: Record<string, string[]>
  retryAfterSeconds?: number
}

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {}
}

export function toAsyncFailure(err: unknown): AsyncFailure {
  const rec = asRecord(err)
  const status = typeof rec.status === 'number' ? rec.status : undefined
  const text =
    typeof rec.detail === 'string' ? rec.detail : typeof rec.message === 'string' ? rec.message : ''
  const isNetwork =
    rec.name === 'NetworkError' || rec.retryable === true || /network request failed/i.test(text)
  let code = 'UNKNOWN'
  if (isNetwork) code = 'NETWORK_OFFLINE'
  else if (typeof rec.code === 'string' && rec.code !== '') code = rec.code
  const retryable =
    isNetwork || status === 408 || status === 429 || (status !== undefined && status >= 500)
  const failure: AsyncFailure = { code, message: text, retryable }
  if (status !== undefined) failure.status = status
  if (typeof rec.retryAfterSeconds === 'number') failure.retryAfterSeconds = rec.retryAfterSeconds
  const rawFieldErrors = rec.fieldErrors
  if (typeof rawFieldErrors === 'object' && rawFieldErrors !== null) {
    const fieldErrors: Record<string, string[]> = {}
    for (const [key, value] of Object.entries(rawFieldErrors as Record<string, unknown>)) {
      if (Array.isArray(value)) {
        fieldErrors[key] = value.filter((item): item is string => typeof item === 'string')
      }
    }
    failure.fieldErrors = fieldErrors
  }
  return failure
}

interface AsyncState<R> {
  status: AsyncStatus
  result: R | undefined
  failure: AsyncFailure | null
}

export interface UseAsyncActionOptions<R> {
  classify?: (result: R) => 'succeeded' | 'partial'
}

export function useAsyncAction<A extends unknown[], R>(
  fn: (signal: AbortSignal, ...args: A) => Promise<R>,
  options?: UseAsyncActionOptions<R>,
) {
  const [state, setState] = useState<AsyncState<R>>({
    status: 'idle',
    result: undefined,
    failure: null,
  })
  const fnRef = useRef(fn)
  const optionsRef = useRef(options)
  const runIdRef = useRef(0)
  const inFlightRef = useRef(false)
  const controllerRef = useRef<AbortController | null>(null)
  const lastArgsRef = useRef<A | null>(null)
  const mountedRef = useRef(true)

  useEffect(() => {
    fnRef.current = fn
    optionsRef.current = options
  })

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      controllerRef.current?.abort()
    }
  }, [])

  const run = useCallback(async (...args: A): Promise<R | undefined> => {
    if (inFlightRef.current) return undefined
    runIdRef.current += 1
    const runId = runIdRef.current
    inFlightRef.current = true
    lastArgsRef.current = args
    const controller = new AbortController()
    controllerRef.current = controller
    setState({ status: 'pending', result: undefined, failure: null })
    try {
      const result = await fnRef.current(controller.signal, ...args)
      if (runId !== runIdRef.current || controller.signal.aborted) return undefined
      const kind = optionsRef.current?.classify?.(result) ?? 'succeeded'
      if (mountedRef.current) setState({ status: kind, result, failure: null })
      return result
    } catch (err: unknown) {
      if (runId !== runIdRef.current || controller.signal.aborted) return undefined
      const failure = toAsyncFailure(err)
      if (mountedRef.current) {
        setState({
          status: failure.retryable ? 'retryable' : 'failed',
          result: undefined,
          failure,
        })
      }
      return undefined
    } finally {
      if (runId === runIdRef.current) inFlightRef.current = false
    }
  }, [])

  const retry = useCallback(async (): Promise<R | undefined> => {
    const args = lastArgsRef.current
    if (args === null) return undefined
    return run(...args)
  }, [run])

  const cancel = useCallback(() => {
    if (!inFlightRef.current) return
    runIdRef.current += 1
    controllerRef.current?.abort()
    inFlightRef.current = false
    if (mountedRef.current) setState({ status: 'cancelled', result: undefined, failure: null })
  }, [])

  const reset = useCallback(() => {
    runIdRef.current += 1
    controllerRef.current?.abort()
    inFlightRef.current = false
    if (mountedRef.current) setState({ status: 'idle', result: undefined, failure: null })
  }, [])

  return {
    status: state.status,
    result: state.result,
    failure: state.failure,
    isBusy: state.status === 'pending' || state.status === 'processing',
    run,
    retry,
    cancel,
    reset,
  }
}
