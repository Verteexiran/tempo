// Health service module - thin wrappers from the OpenAPI schema

import type { ApiError } from '@/services/api/client'

import { apiGet } from '@/services/api/client'

// Types from the API schema
export type MetricFreshness = {
  metric: string
  freshness: 'fresh' | 'stale'
  last_observed_at: string | null
  last_received_at: string | null
  quality: string | null
  source_id: string | null
  source_type: string | null
  threshold_seconds: number | null
}

// Get metric freshness status
export async function getMetricFreshness(metricType: string): Promise<MetricFreshness> {
  try {
    const response = await apiGet(`/api/v1/health/freshness?metric=${metricType}`)
    return response
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      throw error // ApiError
    }
    throw new Error('Network error fetching metric freshness')
  }
}

// Get health timeline
export async function getHealthTimeline(
  cursor?: string,
  metricType?: string,
): Promise<{
  items: Array<{
    id: string
    metric_type: string
    value: number
    unit: string
    observed_at: string
    received_at: string
    source_type: string
    source_id: string | null
    quality: string | null
  }>
  next_cursor: string | null
}> {
  try {
    const params: Record<string, string> = {}
    if (cursor) params.cursor = cursor
    if (metricType) params.metric_type = metricType

    const response = await apiGet('/api/v1/health/timeline', { ...params })
    return response
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      throw error // ApiError
    }
    throw new Error('Network error fetching health timeline')
  }
}
