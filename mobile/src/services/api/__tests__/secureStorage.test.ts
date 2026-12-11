// Secure storage tests
import { secureStorage } from '../../secureStorage'

describe('SecureStorageService', () => {
  beforeEach(() => {
    // Clear mock storage before each test
    secureStorage.signOut()
  })

  test('has initial status of signedOut', () => {
    expect(secureStorage.getStatus()).toBe('signedOut')
  })

  test('getAccessToken returns null when not signed in', () => {
    expect(secureStorage.getAccessToken()).toBeNull()
    expect(secureStorage.getRefreshToken()).toBeNull()
  })

  test('signIn sets status to signedIn', async () => {
    await secureStorage.signIn('test-access-token', 'test-refresh-token')
    expect(secureStorage.getStatus()).toBe('signedIn')
    expect(secureStorage.getAccessToken()).toBe('test-access-token')
    expect(secureStorage.getRefreshToken()).toBe('test-refresh-token')
  })

  test('signOut sets status to signedOut', async () => {
    await secureStorage.signIn('token1', 'refresh1')
    expect(secureStorage.getStatus()).toBe('signedIn')

    await secureStorage.signOut()
    expect(secureStorage.getStatus()).toBe('signedOut')
    expect(secureStorage.getAccessToken()).toBeNull()
    expect(secureStorage.getRefreshToken()).toBeNull()
  })

  test('status updates after load', async () => {
    // After signing in, status should be signedIn
    await secureStorage.signIn('token1', 'refresh1')
    expect(secureStorage.getStatus()).toBe('signedIn')
  })
})
