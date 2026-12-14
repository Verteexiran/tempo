// TEMPO: OS permission adapter for A-08 Permissions Primer.
// Backed by React Native PermissionsAndroid; Android only (v1).
import { Platform, PermissionsAndroid, type Permission } from 'react-native'

export type PermissionKind = 'notifications' | 'activity' | 'location' | 'health'

export type PermissionResult = 'granted' | 'denied' | 'blocked' | 'unavailable'

export interface PermissionsAdapter {
  getStatus(kind: PermissionKind): Promise<PermissionResult>
  request(kind: PermissionKind): Promise<PermissionResult>
}

const POST_NOTIFICATIONS_API_LEVEL = 33

const kindToPermission: Record<PermissionKind, string | undefined> = {
  notifications: 'android.permission.POST_NOTIFICATIONS',
  activity: 'android.permission.ACTIVITY_RECOGNITION',
  location: 'android.permission.ACCESS_COARSE_LOCATION',
  health: undefined,
}

function isAndroid(): boolean {
  return Platform.OS === 'android'
}

function notificationsAvailable(): boolean {
  return isAndroid() && Number(Platform.Version) >= POST_NOTIFICATIONS_API_LEVEL
}

function resultFromStatus(status: string): PermissionResult {
  switch (status) {
    case 'granted':
      return 'granted'
    case 'denied':
      return 'denied'
    case 'never_ask_again':
      return 'blocked'
    default:
      return 'denied'
  }
}

async function checkPermission(permission: string): Promise<PermissionResult> {
  const has = await PermissionsAndroid.check(permission as Permission)
  return has ? 'granted' : 'denied'
}

async function requestPermission(permission: string): Promise<PermissionResult> {
  const result = await PermissionsAndroid.request(permission as Permission)
  return resultFromStatus(result)
}

export class NativePermissionsAdapter implements PermissionsAdapter {
  async getStatus(kind: PermissionKind): Promise<PermissionResult> {
    if (kind === 'health') return 'unavailable'
    if (!isAndroid()) return 'unavailable'
    const permission = kindToPermission[kind]
    if (!permission) return 'unavailable'
    if (kind === 'notifications' && !notificationsAvailable()) return 'granted'
    return checkPermission(permission)
  }

  async request(kind: PermissionKind): Promise<PermissionResult> {
    if (kind === 'health') return 'unavailable'
    if (!isAndroid()) return 'unavailable'
    const permission = kindToPermission[kind]
    if (!permission) return 'unavailable'
    if (kind === 'notifications' && !notificationsAvailable()) return 'granted'
    return requestPermission(permission)
  }
}

export const permissions: PermissionsAdapter = new NativePermissionsAdapter()
