// Measurements service module - thin wrappers from the OpenAPI schema

import type { ApiError } from '@/services/api/client'

import { apiPost, apiGet, apiPatch, apiDelete } from '@/services/api/client'

// Types from the API schema
export type MeasurementCreate = {
  metric_type: string
  value: number
  unit: string
  observed_at: string
  device_id?: string | null
  source_type?: string | null
  source_id?: string | null
  entry_method?: string
  tz_offset_minutes?: number | null
  quality?: string
  schema_version?: string
  provenance?: Record<string, unknown>
  value_secondary?: number | null
}

export type MeasurementResponse = {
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
}

// Create a single measurement
export async function createMeasurement(
  measurement: MeasurementCreate,
): Promise<MeasurementResponse> {
  try {
    const response = await apiPost('/api/v1/measurements', measurement)
    return response
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      throw error // ApiError
    }
    throw new Error('Network error creating measurement')
  }
}

// Get measurements list with pagination
export async function getMeasurements(
  cursor?: string,
  metricType?: string,
): Promise<{
  items: MeasurementResponse[]
  next_cursor: string | null
}> {
  try {
    const params: Record<string, string> = {}
    if (cursor) params.cursor = cursor
    if (metricType) params.metric_type = metricType

    const response = await apiGet('/api/v1/measurements', { ...params })
    return response
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      throw error // ApiError
    }
    throw new Error('Network error fetching measurements')
  }
}

// Get a specific measurement by ID
export async function getMeasurement(id: string): Promise<MeasurementResponse> {
  try {
    const response = await apiGet(`/api/v1/measurements/${id}`)
    return response
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      throw error // ApiError
    }
    throw new Error('Network error fetching measurement')
  }
}

// Correct a measurement value
export async function correctMeasurement(
  id: string,
  value: number,
  valueSecondary?: number | null,
): Promise<{ entry_method?: string | null; provenance?: Record<string, unknown> | null }> {
  try {
    const response = await apiPatch(`/api/v1/measurements/${id}/correct`, {
      value,
      value_secondary: valueSecondary,
    })
    return response
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      throw error // ApiError
    }
    throw new Error('Network error correcting measurement')
  }
}

// Delete a measurement
export async function deleteMeasurement(id: string): Promise<{ detail: string }> {
  try {
    const response = await apiDelete(`/api/v1/measurements/${id}`)
    return response
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      throw error // ApiError
    }
    throw new Error('Network error deleting measurement')
  }
}

// Batch sync measurements
export async function batchSyncMeasurements(
  items: Array<{
    id: string
    metric_type: string
    value: number
    unit: string
    observed_at: string
    source_type: string
    source_id: string | null
    provenance?: Record<string, unknown>
  }>,
): Promise<{
  items: Array<{ id: string; reason?: string | null; status: string }>
  overall_status: string
}> {
  try {
    const response = await apiPost('/api/v1/measurements/batch', { items })
    return response
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      throw error // ApiError
    }
    throw new Error('Network error batch syncing measurements')
  }
}
