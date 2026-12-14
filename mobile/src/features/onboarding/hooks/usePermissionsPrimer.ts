// TEMPO: Hook for the A-08 Permissions Primer screen.
// Reads OS permission status, requests only selected kinds, and advances onboarding on success.
import { AppState, AppStateStatus } from 'react-native'
import { useCallback, useEffect, useState } from 'react'

import { permissions } from '@/services/permissions'
import { advanceOnboarding } from '@/services/api/services/onboarding'

export type PrimerKind = 'notifications' | 'activity' | 'location' | 'health'

export type PrimerResult = Record<PrimerKind, PermissionResult>

export type PermissionResult = 'granted' | 'denied' | 'blocked' | 'unavailable'

const primerKinds: readonly PrimerKind[] = ['notifications', 'activity', 'location', 'health']

// Health always returns unavailable and is never requested via the OS adapter.
const requestableKinds: readonly PrimerKind[] = ['notifications', 'activity', 'location']

export function usePermissionsPrimer() {
  const [selections, setSelections] = useState<Record<PrimerKind, boolean>>({
    notifications: false,
    activity: false,
    location: false,
    health: false,
  })
  const [results, setResults] = useState<PrimerResult>({
    notifications: 'unavailable',
    activity: 'unavailable',
    location: 'unavailable',
    health: 'unavailable',
  })
  const [status, setStatus] = useState<'idle' | 'pending' | 'succeeded' | 'failed'>('idle')
  const [error, setError] = useState<string | null>(null)

  const updateSelection = useCallback((kind: PrimerKind, value: boolean) => {
    setSelections((current) => ({ ...current, [kind]: value }))
  }, [])

  const readStatuses = useCallback(async (): Promise<void> => {
    const next: Partial<PrimerResult> = {}
    for (const kind of primerKinds) {
      next[kind] = await permissions.getStatus(kind)
    }
    setResults((current) => ({ ...current, ...next }) as PrimerResult)
  }, [])

  useEffect(() => {
    readStatuses()
    const subscription = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        void readStatuses()
      }
    })
    return () => {
      subscription.remove()
    }
  }, [readStatuses])

  const grantPrimer = useCallback(async (): Promise<boolean> => {
    setStatus('pending')
    setError(null)
    try {
      // Request only selected kinds; never infer OS permission from consent.
      // Health is never requested via the OS adapter (always unavailable).
      for (const kind of requestableKinds) {
        if (!selections[kind]) continue
        const result = await permissions.request(kind)
        setResults((current) => ({ ...current, [kind]: result }))
      }
      await advanceOnboarding('devices')
      setStatus('succeeded')
      return true
    } catch (err: unknown) {
      setStatus('failed')
      setError(err instanceof Error ? err.message : 'common.network')
      return false
    }
  }, [selections])

  const skip = useCallback(async (): Promise<void> => {
    setStatus('pending')
    setError(null)
    try {
      await advanceOnboarding('devices')
      setStatus('succeeded')
    } catch (err: unknown) {
      setStatus('failed')
      setError(err instanceof Error ? err.message : 'common.network')
    }
  }, [])

  return {
    selections,
    updateSelection,
    results,
    status,
    error,
    grantPrimer,
    skip,
    readStatuses,
  }
}
