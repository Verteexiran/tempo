import { act, renderHook } from '@testing-library/react-native'

import { toAsyncFailure, useAsyncAction } from '../useAsyncAction'

interface Deferred<T> {
  promise: Promise<T>
  resolve: (value: T) => void
  reject: (reason: unknown) => void
}

function deferred<T>(): Deferred<T> {
  let resolve: (value: T) => void = () => undefined
  let reject: (reason: unknown) => void = () => undefined
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

describe('useAsyncAction', () => {
  test('starts idle', async () => {
    const { result } = await renderHook(() => useAsyncAction(async () => 1))
    expect(result.current.status).toBe('idle')
    expect(result.current.isBusy).toBe(false)
  })

  test('is never succeeded before the promise resolves', async () => {
    const d = deferred<number>()
    const { result } = await renderHook(() => useAsyncAction(() => d.promise))
    await act(async () => {
      void result.current.run()
    })
    expect(result.current.status).toBe('pending')
    expect(result.current.isBusy).toBe(true)
    await act(async () => {
      d.resolve(42)
      await d.promise
    })
    expect(result.current.status).toBe('succeeded')
    expect(result.current.result).toBe(42)
  })

  test('API error is failed and keeps the code', async () => {
    const { result } = await renderHook(() =>
      useAsyncAction(async () => {
        throw { code: 'auth.otp_invalid', status: 400, detail: 'bad' }
      }),
    )
    await act(async () => {
      await result.current.run()
    })
    expect(result.current.status).toBe('failed')
    expect(result.current.failure?.code).toBe('auth.otp_invalid')
  })

  test('network error is retryable and retry() can succeed', async () => {
    let calls = 0
    const { result } = await renderHook(() =>
      useAsyncAction(async () => {
        calls += 1
        if (calls === 1) throw { name: 'NetworkError', message: 'offline', retryable: true }
        return 'ok'
      }),
    )
    await act(async () => {
      await result.current.run()
    })
    expect(result.current.status).toBe('retryable')
    await act(async () => {
      await result.current.retry()
    })
    expect(result.current.status).toBe('succeeded')
    expect(calls).toBe(2)
  })

  test('429 is retryable and keeps retryAfterSeconds', async () => {
    const { result } = await renderHook(() =>
      useAsyncAction(async () => {
        throw { code: 'rate_limited', status: 429, retryAfterSeconds: 30 }
      }),
    )
    await act(async () => {
      await result.current.run()
    })
    expect(result.current.status).toBe('retryable')
    expect(result.current.failure?.retryAfterSeconds).toBe(30)
  })

  test('a second run while one is in flight is ignored', async () => {
    const d = deferred<number>()
    const fn = jest.fn(() => d.promise)
    const { result } = await renderHook(() => useAsyncAction(fn))
    await act(async () => {
      void result.current.run()
      void result.current.run()
    })
    expect(fn).toHaveBeenCalledTimes(1)
    await act(async () => {
      d.resolve(1)
      await d.promise
    })
    expect(result.current.status).toBe('succeeded')
  })

  test('cancel aborts the signal and a late result cannot change the state', async () => {
    const d = deferred<number>()
    let seen: AbortSignal | undefined
    const { result } = await renderHook(() =>
      useAsyncAction((signal: AbortSignal) => {
        seen = signal
        return d.promise
      }),
    )
    await act(async () => {
      void result.current.run()
    })
    await act(async () => {
      result.current.cancel()
    })
    expect(result.current.status).toBe('cancelled')
    expect(seen?.aborted).toBe(true)
    await act(async () => {
      d.resolve(7)
      await d.promise
    })
    expect(result.current.status).toBe('cancelled')
  })

  test('classify can report a partial result', async () => {
    const { result } = await renderHook(() =>
      useAsyncAction(async () => ({ saved: 2, total: 3 }), {
        classify: (r) => (r.saved < r.total ? 'partial' : 'succeeded'),
      }),
    )
    await act(async () => {
      await result.current.run()
    })
    expect(result.current.status).toBe('partial')
  })
})

describe('toAsyncFailure', () => {
  test('unknown errors are not retryable', () => {
    expect(toAsyncFailure(new Error('boom')).code).toBe('UNKNOWN')
  })
  test('5xx is retryable and fieldErrors are string arrays only', () => {
    const failure = toAsyncFailure({
      code: 'x',
      status: 503,
      fieldErrors: { phone: ['bad', 5], other: 'nope' },
    })
    expect(failure.retryable).toBe(true)
    expect(failure.fieldErrors).toEqual({ phone: ['bad'] })
  })
})
