import { describe, it, expect, beforeEach } from '@jest/globals'

import { useAuthIntentStore } from '../authIntentStore'

describe('Auth Intent Store', () => {
  beforeEach(() => {
    useAuthIntentStore.setState({
      intent: null,
      phone: null,
      otpCooldownUntil: null,
      otpExpiresAt: null,
    })
  })

  it('sets intent and phone', () => {
    useAuthIntentStore.getState().setIntent('signup')
    useAuthIntentStore.getState().setPhone('09121234567')
    const state = useAuthIntentStore.getState()
    expect(state.intent).toBe('signup')
    expect(state.phone).toBe('09121234567')
  })

  it('sets and clears cooldown', () => {
    const until = Date.now() + 60_000
    const expires = Date.now() + 300_000
    useAuthIntentStore.getState().setCooldown(until, expires)
    let state = useAuthIntentStore.getState()
    expect(state.otpCooldownUntil).toBe(until)
    expect(state.otpExpiresAt).toBe(expires)

    useAuthIntentStore.getState().clearCooldown()
    state = useAuthIntentStore.getState()
    expect(state.otpCooldownUntil).toBeNull()
    expect(state.otpExpiresAt).toBeNull()
  })

  it('resets all fields', () => {
    useAuthIntentStore.getState().setIntent('login')
    useAuthIntentStore.getState().setPhone('09121234567')
    useAuthIntentStore.getState().setCooldown(Date.now() + 60_000, Date.now() + 300_000)
    useAuthIntentStore.getState().reset()
    const state = useAuthIntentStore.getState()
    expect(state.intent).toBeNull()
    expect(state.phone).toBeNull()
    expect(state.otpCooldownUntil).toBeNull()
    expect(state.otpExpiresAt).toBeNull()
  })
})
