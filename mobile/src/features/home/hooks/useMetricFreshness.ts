import { useQuery } from '@tanstack/react-query'

import type { components } from '@/services/api/generated/schema'

import { apiGet } from '@/services/api/client'

export type MetricFreshness = components['schemas']['MetricFreshness']

export function useMetricFreshness(
  metricTypes: readonly string[] = ['sleep', 'heart_rate', 'activity', 'recovery'],
) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['metric-freshness', ...metricTypes],
    queryFn: async () => {
      const freshness = await apiGet<MetricFreshness[]>('/api/v1/health/freshness')
      return freshness.filter((metric) => metricTypes.includes(metric.metric))
    },
    staleTime: 60_000,
  })

  return { data, isLoading, error }
}
