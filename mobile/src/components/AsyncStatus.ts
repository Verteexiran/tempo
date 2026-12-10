// Pure visual mapping for the shared async status vocabulary:
// pending | processing | succeeded | failed | retryable | cancelled | partial
// -> label key (into fa.status) + tone (good/warn/danger/neutral).
//
// No side effects, no imports — safe to unit test in isolation.
export type AsyncStatus =
  'idle' | 'pending' | 'processing' | 'succeeded' | 'failed' | 'retryable' | 'cancelled' | 'partial'

export interface AsyncStatusMapping {
  /** Leaf path into `fa.status` (e.g. 'status.succeeded'). */
  labelKey: string
  tone: 'good' | 'warn' | 'danger' | 'neutral'
}

const mapping: Record<AsyncStatus, AsyncStatusMapping> = {
  idle: { labelKey: 'status.idle', tone: 'neutral' },
  pending: { labelKey: 'status.pending', tone: 'neutral' },
  processing: { labelKey: 'status.processing', tone: 'neutral' },
  succeeded: { labelKey: 'status.succeeded', tone: 'good' },
  failed: { labelKey: 'status.failed', tone: 'danger' },
  retryable: { labelKey: 'status.retryable', tone: 'warn' },
  cancelled: { labelKey: 'status.cancelled', tone: 'neutral' },
  partial: { labelKey: 'status.partial', tone: 'warn' },
}

/**
 * Map an async status to its display label key and tone.
 * Pure function: same input always yields same output.
 */
export function mapAsyncStatus(status: AsyncStatus): AsyncStatusMapping {
  return mapping[status]
}
