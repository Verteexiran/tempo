import React from 'react'
import { Text, View } from 'react-native'

import { t } from '../../i18n'

import { allScreenIds, ScreenIdMap, type ScreenId } from './generated/screens'

import type { ComponentType } from 'react'

export type TabId =
  'home' | 'health' | 'assistant' | 'family' | 'profile' | 'auth' | 'devices' | 'other'
export type ScreenPresentation = 'stack' | 'modal' | 'tab'

export interface ScreenRegistryEntry {
  component: ComponentType<Record<string, never>>
  module: string
  tab: TabId
  presentation: ScreenPresentation
  requiresAuth: boolean
  requiresOnboardingComplete: boolean
  gated?: boolean
}

function createPlaceholderScreen(screenId: ScreenId): ComponentType<Record<string, never>> {
  return function PlaceholderScreen() {
    const config = ScreenIdMap[screenId]
    if (!__DEV__) {
      return (
        <View
          accessibilityRole="alert"
          testID="release-not-implemented"
          style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text>{t('registry.notImplemented')}</Text>
        </View>
      )
    }
    return (
      <View testID={screenId} style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>{screenId}</Text>
        <Text>{config.name}</Text>
      </View>
    )
  }
}

export const screenRegistry = Object.fromEntries(
  allScreenIds.map((id) => {
    const config = ScreenIdMap[id]
    const prefix = id.slice(0, id.indexOf('-'))
    const tab: TabId =
      prefix === 'A'
        ? 'auth'
        : prefix === 'H'
          ? 'home'
          : prefix === 'S'
            ? 'health'
            : prefix === 'AI'
              ? 'assistant'
              : prefix === 'F'
                ? 'family'
                : prefix === 'DVC'
                  ? 'devices'
                  : prefix === 'P'
                    ? 'profile'
                    : 'other'
    return [
      id,
      {
        component: createPlaceholderScreen(id),
        module: config.module,
        tab,
        presentation: prefix === 'A' || prefix === 'SOS' ? 'stack' : 'tab',
        requiresAuth: prefix !== 'A',
        requiresOnboardingComplete: prefix !== 'A',
        gated: id === 'S-03' || id === 'SOS-00' || id === 'SOS-01',
      } satisfies ScreenRegistryEntry,
    ]
  }),
) as Record<ScreenId, ScreenRegistryEntry>

export function getScreenConfig(id: ScreenId): ScreenRegistryEntry | undefined {
  return screenRegistry[id]
}

export function getScreenTab(id: ScreenId): TabId {
  return screenRegistry[id]?.tab ?? 'other'
}

export function requiresAuth(id: ScreenId): boolean {
  return screenRegistry[id]?.requiresAuth ?? true
}

export function requiresOnboardingComplete(id: ScreenId): boolean {
  return screenRegistry[id]?.requiresOnboardingComplete ?? true
}
