import { useEffect, useState } from 'react'

/**
 * Tracks a server-provided cooldown until a timestamp (ms). Drives its own
 * interval so the countdown is not dependent on render-clock math.
 * Returns remaining whole seconds and whether the cooldown is active.
 */
export function useCooldownUntil(until: number | null): {
  remainingSeconds: number
  active: boolean
} {
  const [remainingSeconds, setRemainingSeconds] = useState(0)

  useEffect(() => {
    if (!until) {
      setRemainingSeconds(0)
      return
    }
    const tick = () => {
      const now = Date.now()
      const remaining = Math.ceil((until - now) / 1000)
      setRemainingSeconds(Math.max(0, remaining))
    }
    tick()
    const interval = setInterval(tick, 1000)
    return () => clearInterval(interval)
  }, [until])

  return {
    remainingSeconds,
    active: remainingSeconds > 0,
  }
}
