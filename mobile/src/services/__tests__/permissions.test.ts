// TEMPO: OS permission adapter tests.
import { PermissionsAndroid, Platform } from 'react-native'

import { permissions } from '../permissions'

const mockCheck = jest.spyOn(PermissionsAndroid, 'check')
const mockRequest = jest.spyOn(PermissionsAndroid, 'request')

describe('permissions adapter', () => {
  const originalVersion = Platform.Version
  const originalOS = Platform.OS

  beforeEach(() => {
    jest.clearAllMocks()
    mockCheck.mockReset()
    mockRequest.mockReset()
    Object.defineProperty(Platform, 'OS', { value: 'android', configurable: true })
    Object.defineProperty(Platform, 'Version', { value: 34, configurable: true })
  })

  afterAll(() => {
    mockCheck.mockRestore()
    mockRequest.mockRestore()
    Object.defineProperty(Platform, 'OS', { value: originalOS, configurable: true })
    Object.defineProperty(Platform, 'Version', { value: originalVersion, configurable: true })
  })

  test('health is always unavailable', async () => {
    expect(await permissions.getStatus('health')).toBe('unavailable')
    expect(await permissions.request('health')).toBe('unavailable')
  })

  test('never_ask_again maps to blocked', async () => {
    mockRequest.mockResolvedValue(PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN)
    const result = await permissions.request('activity')
    expect(result).toBe('blocked')
    expect(mockRequest).toHaveBeenCalledWith('android.permission.ACTIVITY_RECOGNITION')
  })

  test('denied maps to denied', async () => {
    mockRequest.mockResolvedValue(PermissionsAndroid.RESULTS.DENIED)
    const result = await permissions.request('location')
    expect(result).toBe('denied')
  })

  test('granted maps to granted', async () => {
    mockRequest.mockResolvedValue(PermissionsAndroid.RESULTS.GRANTED)
    const result = await permissions.request('notifications')
    expect(result).toBe('granted')
  })

  test('notifications on API < 33 returns granted without requesting', async () => {
    Object.defineProperty(Platform, 'Version', { value: 32, configurable: true })
    const result = await permissions.request('notifications')
    expect(result).toBe('granted')
    expect(mockRequest).not.toHaveBeenCalled()
  })

  test('getStatus activity uses correct permission', async () => {
    mockCheck.mockResolvedValue(true)
    const result = await permissions.getStatus('activity')
    expect(result).toBe('granted')
    expect(mockCheck).toHaveBeenCalledWith('android.permission.ACTIVITY_RECOGNITION')
  })
})
