import { create } from 'zustand'

export type AuthIntent = 'signup' | 'login'

export interface AuthIntentState {
  intent: AuthIntent | null
  phone: string | null
  otpCooldownUntil: number | null
  otpExpiresAt: number | null
  setIntent: (intent: AuthIntent) => void
  setPhone: (phone: string) => void
  setCooldown: (cooldownUntil: number, expiresAt: number) => void
  clearCooldown: () => void
  reset: () => void
}

export const useAuthIntentStore = create<AuthIntentState>((set) => ({
  intent: null,
  phone: null,
  otpCooldownUntil: null,
  otpExpiresAt: null,
  setIntent: (intent) => set({ intent }),
  setPhone: (phone) => set({ phone }),
  setCooldown: (cooldownUntil, expiresAt) =>
    set({ otpCooldownUntil: cooldownUntil, otpExpiresAt: expiresAt }),
  clearCooldown: () => set({ otpCooldownUntil: null, otpExpiresAt: null }),
  reset: () =>
    set({
      intent: null,
      phone: null,
      otpCooldownUntil: null,
      otpExpiresAt: null,
    }),
}))
