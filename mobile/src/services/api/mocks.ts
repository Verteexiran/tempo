// Mock adapter for TEMPO API
// - Implements the same service interfaces as the real API
// - MOCK_API flag: when on, uses mock data; forced OFF in release builds
// - Persistent dev-only banner when mocks are active

import { apiFetch, apiGet, apiPost, apiPatch, apiDelete } from './client'

import type { ApiError } from './client'

// MOCK_API flag - should be forced OFF in release builds
// Set via process.env.MOCK_API or expo config
export const MOCK_API =
  __DEV__ && (process.env.MOCK_API === 'true' || process.env.EXPO_PUBLIC_MOCK_API === 'true')

// Mock data types
export interface MockMeasurement {
  id: string
  user_id: string
  metric_type: string
  value: number
  unit: string
  observed_at: string
  received_at: string
  created_at: string
  entry_method: string
  source_type: string
  source_id: string | null
  provenance: Record<string, unknown>
  quality: string
  schema_version: string
  tz_offset_minutes: number
  dedupe_key: string
  is_preferred: boolean
  value_secondary?: number | null
}

interface MockMeasurementInput {
  metric_type: string
  value: number
  unit: string
  observed_at: string
  entry_method?: string
  source_type?: string
  source_id?: string | null
  provenance?: Record<string, unknown>
  quality?: string
  schema_version?: string
  tz_offset_minutes?: number
}

// Mock data storage (in-memory for dev)
const mockMeasurementsStore = new Map<string, MockMeasurement>()
const mockDataStore = new Map<string, unknown>()

// Generate mock measurement ID
function generateMockId(): string {
  return 'm_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36)
}

// Mock data handlers
mockDataStore.set('otp_request', (phone: string, intent: 'signup' | 'login') => {
  return {
    cooldown_seconds: 30,
    expires_in_seconds: 300,
  }
})

mockDataStore.set(
  'otp_verify',
  (phone: string, code: string, device: unknown, intent: 'signup' | 'login' = 'login') => {
    return {
      access_token: 'mock_access_token_' + Math.random().toString(36).substr(2, 16),
      expires_in: 3600,
      refresh_token: 'mock_refresh_token_' + Math.random().toString(36).substr(2, 16),
      user: {
        id: 'user_' + Math.random().toString(36).substr(2, 9),
        is_new_user: intent === 'signup',
        onboarding_state: 'not_started',
      },
    }
  },
)

mockDataStore.set('refresh', (refreshToken: string) => {
  return {
    access_token: 'new_mock_access_token_' + Math.random().toString(36).substr(2, 16),
    expires_in: 3600,
    refresh_token: 'new_mock_refresh_token_' + Math.random().toString(36).substr(2, 16),
  }
})

mockDataStore.set('logout', () => {
  return { detail: 'Successfully logged out' }
})

// Mock: Consent state
mockDataStore.set('consent_state', () => {
  return {
    state: {
      health_data: {
        decision: 'granted',
        document_version: 1,
        purpose: 'health_data_collection',
        scope: {},
        source_screen_id: 'A-05',
      },
    },
    documents: [],
  }
})

// Mock: Profile
mockDataStore.set('profile', () => {
  return {
    id: 'user_mock_' + Math.random().toString(36).substr(2, 9),
    is_new_user: true,
    onboarding_state: 'not_started',
  }
})

// Mock: Onboarding advance
mockDataStore.set('onboarding_advance', (toState: string) => {
  return { status: 'ok' }
})

// Mock: Measurement create
mockDataStore.set('measurement_create', (measurement: MockMeasurementInput) => {
  const id = generateMockId()
  const mockMeasurement: MockMeasurement = {
    id,
    user_id: 'user_mock_' + Math.random().toString(36).substr(2, 9),
    metric_type: measurement.metric_type,
    value: measurement.value,
    unit: measurement.unit,
    observed_at: measurement.observed_at,
    received_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    entry_method: measurement.entry_method || 'manual',
    source_type: measurement.source_type || 'manual',
    source_id: measurement.source_id || null,
    provenance: measurement.provenance || {},
    quality: measurement.quality || 'unknown',
    schema_version: measurement.schema_version || 'v1.0',
    tz_offset_minutes: measurement.tz_offset_minutes || 0,
    dedupe_key: 'dedupe_' + Math.random().toString(36).substr(2, 9),
    is_preferred: false,
  }
  mockMeasurementsStore.set(id, mockMeasurement)
  return { ...mockMeasurement, dedupe_key: mockMeasurement.dedupe_key }
})

// Mock: Get measurements list
mockDataStore.set('measurements_list', (cursor?: string, metricType?: string) => {
  const items = Array.from(mockMeasurementsStore.values())
  let filtered = items

  if (metricType) {
    filtered = filtered.filter((m) => m.metric_type === metricType)
  }

  // Sort by observed_at descending (newest first)
  filtered = filtered.sort(
    (a, b) => new Date(b.observed_at).getTime() - new Date(a.observed_at).getTime(),
  )

  return {
    items: filtered.slice(0, 50),
    next_cursor: mockMeasurementsStore.size > 50 ? String(mockMeasurementsStore.size) : null,
  }
})

// Mock: Get measurement by ID
mockDataStore.set('measurement_get', (id: string) => {
  const measurement = mockMeasurementsStore.get(id)
  if (!measurement) {
    throw new Error('Measurement not found')
  }
  return { ...measurement }
})

// Mock: Correct measurement
mockDataStore.set(
  'measurement_correct',
  (id: string, value: number, valueSecondary?: number | null) => {
    const measurement = mockMeasurementsStore.get(id)
    if (!measurement) {
      throw new Error('Measurement not found')
    }
    measurement.value = value
    if (valueSecondary !== undefined) {
      measurement.value_secondary = valueSecondary
    }
    return { ...measurement }
  },
)

// Mock: Delete measurement
mockDataStore.set('measurement_delete', (id: string) => {
  mockMeasurementsStore.delete(id)
  return { detail: 'Measurement deleted' }
})

// Mock: Batch sync
mockDataStore.set('batch_sync', (items: unknown[]) => {
  const results = items.map(() => ({ status: 'succeeded', reason: null }))
  return {
    items: results,
    overall_status: 'succeeded',
  }
})

// Mock: Metric freshness
mockDataStore.set('metric_freshness', (metricType: string) => {
  return {
    metric: metricType,
    freshness: 'fresh',
    last_observed_at: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    last_received_at: new Date().toISOString(),
    quality: 'good',
    source_id: 'device_mock_' + Math.random().toString(36).substr(2, 6),
    source_type: 'device',
    threshold_seconds: 300,
  }
})

// Mock: Daily brief data
mockDataStore.set('daily_brief', () => {
  return {
    summary: null,
    factors: {
      sleep: null,
      activity: null,
      heart_rate: null,
      data_freshness: null,
    },
    recommendation: null,
  }
})

// Mock: Insight detail data
mockDataStore.set('insight_detail', () => {
  return {
    status: null,
    statement: null,
    evidence: {
      contributing_factor: null,
      source: null,
      received_at: null,
      quality_coverage: null,
    },
    warning: null,
  }
})

// Mock: Recommendation detail data
mockDataStore.set('recommendation_detail', () => {
  return {
    status: null,
    text: null,
    reason: null,
    current_action: null,
  }
})

// Mock: Mark recommendation done
mockDataStore.set('mark_recommendation_done', () => {
  return { success: true }
})

// Mock: Defer recommendation
mockDataStore.set('defer_recommendation', () => {
  return { success: true, reminderScheduled: false }
})

// Mock: Dismiss recommendation
mockDataStore.set('dismiss_recommendation', () => {
  return { success: true }
})

// Mock: Health timeline
mockDataStore.set('health_timeline', (cursor?: string, metricType?: string) => {
  const items = Array.from(mockMeasurementsStore.values())
  let filtered = items

  if (metricType) {
    filtered = filtered.filter((m) => m.metric_type === metricType)
  }

  filtered = filtered.sort(
    (a, b) => new Date(b.observed_at).getTime() - new Date(a.observed_at).getTime(),
  )

  return {
    items: filtered.slice(0, 20),
    next_cursor: null,
  }
})
