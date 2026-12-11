import { useSessionStore } from '../sessionStore'

import { secureStorage } from '@/services/secureStorage'

describe('Session Store', () => {
  beforeEach(async () => {
    await secureStorage.signOut()
    useSessionStore.setState({
      status: 'signedOut',
      accessToken: null,
      refreshToken: null,
    })
  })

  test('signIn updates state', async () => {
    await useSessionStore.getState().signIn('access', 'refresh')
    expect(useSessionStore.getState().status).toBe('signedIn')
    expect(useSessionStore.getState().accessToken).toBe('access')
  })

  test('signOut clears state', async () => {
    await useSessionStore.getState().signIn('access', 'refresh')
    await useSessionStore.getState().signOut()
    expect(useSessionStore.getState().status).toBe('signedOut')
    expect(useSessionStore.getState().accessToken).toBeNull()
  })
})
