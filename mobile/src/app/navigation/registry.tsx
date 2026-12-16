import React from 'react'
import { Text, View } from 'react-native'

import { t } from '../../i18n'
import { A00SplashScreen } from '../../features/auth/screens/A00SplashScreen'
import { A01WelcomeScreen } from '../../features/auth/screens/A01WelcomeScreen'
import { A02LanguageScreen } from '../../features/auth/screens/A02LanguageScreen'
import { A03MobileNumberScreen } from '../../features/auth/screens/A03MobileNumberScreen'
import { A04OtpVerificationScreen } from '../../features/auth/screens/A04OtpVerificationScreen'
import { A06ProfileScreen } from '../../features/onboarding/screens/A06ProfileScreen'
import { A05ConsentsScreen } from '../../features/onboarding/screens/A05ConsentsScreen'
import { A07HealthBaselineScreen } from '../../features/onboarding/screens/A07HealthBaselineScreen'
import { A08PermissionsPrimerScreen } from '../../features/onboarding/screens/A08PermissionsPrimerScreen'
import { A09DeviceIntroScreen } from '../../features/onboarding/screens/A09DeviceIntroScreen'
import { A10ReadinessScreen } from '../../features/onboarding/screens/A10ReadinessScreen'
import { A11OnboardingCompleteScreen } from '../../features/onboarding/screens/A11OnboardingCompleteScreen'
import { H00HomeDashboardScreen } from '../../features/home/screens/H00HomeDashboardScreen'
import { H01DailyBriefScreen } from '../../features/home/screens/H01DailyBriefScreen'
import { H02InsightDetailScreen } from '../../features/home/screens/H02InsightDetailScreen'
import { H03RecommendationDetailScreen } from '../../features/home/screens/H03RecommendationDetailScreen'
import { H06DataFreshnessScreen } from '../../features/home/screens/H06DataFreshnessScreen'

import { allScreenIds, ScreenIdMap, type ScreenId } from './generated/screens'

import type { ComponentType } from 'react'

const realScreens: Partial<Record<ScreenId, ComponentType<Record<string, never>>>> = {
  'A-00': A00SplashScreen,
  'A-01': A01WelcomeScreen,
  'A-02': A02LanguageScreen,
  'A-03': A03MobileNumberScreen,
  'A-04': A04OtpVerificationScreen,
  'A-05': A05ConsentsScreen,
  'A-06': A06ProfileScreen,
  'A-07': A07HealthBaselineScreen,
  'A-08': A08PermissionsPrimerScreen,
  'A-09': A09DeviceIntroScreen,
  'A-10': A10ReadinessScreen,
  'A-11': A11OnboardingCompleteScreen,
  'H-00': H00HomeDashboardScreen,
  'H-01': H01DailyBriefScreen,
  'H-02': H02InsightDetailScreen,
  'H-03': H03RecommendationDetailScreen,
  'H-06': H06DataFreshnessScreen,
}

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
        component: realScreens[id] ?? createPlaceholderScreen(id),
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
