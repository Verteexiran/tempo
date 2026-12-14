// TEMPO: Hook for the A-10 Initial Data Readiness Check screen.
// Evaluates source / permission / quality indicators and the authoritative
// check-initial-data readiness decision. Missing is not zero; stale is not fresh.
import { useCallback, useState } from 'react'

import { t } from '@/i18n'
import { getMetricFreshness } from '@/services/api/services/health'
import { getConsentState } from '@/services/api/services/consents'
import { getMeasurements } from '@/services/api/services/measurements'
import { checkInitialData } from '@/services/api/services/onboarding'
import { permissions } from '@/services/permissions'

export type LabelKey =
  | 'a10.sourceLabel'
  | 'a10.permissionLabel'
  | 'a10.qualityLabel'
  | 'a10.checkAgain'
  | 'a10.continueInsufficient'
  | 'a10.checking'
  | 'a10.sourceConnected'
  | 'a10.sourceMissing'
  | 'a10.permissionActive'
  | 'a10.permissionDenied'
  | 'a10.qualityConfirmed'
  | 'a10.qualityMissing'
  | 'a10.qualityStale'
  | 'a10.readyTitle'
  | 'a10.readyBody'
  | 'a10.noScoreTitle'
  | 'a10.noScoreBody'

export type ReadinessIndicator = {
  ok: boolean
  label: string
  labelKey: LabelKey
}

export type ReadinessState = {
  source: ReadinessIndicator | null
  permission: ReadinessIndicator | null
  quality: ReadinessIndicator | null
  ready: boolean | null
}

export function useA10Readiness() {
  const [status, setStatus] = useState<'idle' | 'pending' | 'succeeded' | 'failed'>('idle')
  const [error, setError] = useState<string | null>(null)
  const [state, setState] = useState<ReadinessState>({
    source: null,
    permission: null,
    quality: null,
    ready: null,
  })

  const runCheck = useCallback(async (): Promise<void> => {
    setStatus('pending')
    setError(null)
    try {
      const [measurements, consentState] = await Promise.all([getMeasurements(), getConsentState()])
      const items = Array.isArray(measurements.items) ? measurements.items : []
      const latest = items.slice().sort((left, right) => {
        const leftObservedAt = new Date(left.observed_at).getTime()
        const rightObservedAt = new Date(right.observed_at).getTime()
        return rightObservedAt - leftObservedAt
      })[0]

      const sourceConnected = items.length > 0
      const sourceKey: LabelKey = sourceConnected ? 'a10.sourceConnected' : 'a10.sourceMissing'
      setState((current) => ({
        ...current,
        source: {
          ok: sourceConnected,
          label: t(sourceKey),
          labelKey: sourceKey,
        },
      }))

      const osStatus = await permissions.getStatus('health')
      const consentGranted = consentState.state?.health_data?.decision === 'granted'
      const permissionActive = osStatus !== 'denied' && consentGranted
      const permissionKey: LabelKey = permissionActive
        ? 'a10.permissionActive'
        : 'a10.permissionDenied'
      setState((current) => ({
        ...current,
        permission: {
          ok: permissionActive,
          label: t(permissionKey),
          labelKey: permissionKey,
        },
      }))

      let qualityConfirmed = false
      let qualityKey: LabelKey = 'a10.qualityMissing'
      if (latest) {
        const freshness = await getMetricFreshness(latest.metric_type)
        qualityConfirmed =
          freshness.freshness === 'fresh' &&
          Boolean(freshness.source_id) &&
          Boolean(freshness.last_observed_at) &&
          Boolean(freshness.quality) &&
          Boolean(latest.unit)
        qualityKey = qualityConfirmed
          ? 'a10.qualityConfirmed'
          : freshness.freshness === 'stale'
            ? 'a10.qualityStale'
            : 'a10.qualityMissing'
      }
      setState((current) => ({
        ...current,
        quality: {
          ok: qualityConfirmed,
          label: t(qualityKey),
          labelKey: qualityKey,
        },
      }))

      const readiness = await checkInitialData()
      setState((current) => ({ ...current, ready: readiness.ready }))
      setStatus('succeeded')
    } catch (err: unknown) {
      setStatus('failed')
      setError(err instanceof Error ? err.message : t('common.error'))
    }
  }, [])

  return { status, error, ...state, runCheck }
}
