import { create } from 'zustand'

import { secureStorage } from '../../../services/secureStorage'

export interface SessionState {
  status: 'unknown' | 'signedOut' | 'signedIn'
  accessToken: string | null
  refreshToken: string | null
  signIn: (accessToken: string, refreshToken: string) => Promise<void>
  setRefreshToken: (token: string) => Promise<void>
  signOut: () => Promise<void>
}

export const useSessionStore = create<SessionState>((set) => ({
  status: secureStorage.getStatus(),
  accessToken: secureStorage.getAccessToken(),
  refreshToken: secureStorage.getRefreshToken(),
  signIn: async (accessToken, refreshToken) => {
    await secureStorage.signIn(accessToken, refreshToken)
    set({ status: 'signedIn', accessToken, refreshToken })
  },
  setRefreshToken: async (refreshToken) => {
    await secureStorage.setRefreshToken(refreshToken)
    set({ refreshToken })
  },
  signOut: async () => {
    await secureStorage.signOut()
    set({ status: 'signedOut', accessToken: null, refreshToken: null })
  },
}))
