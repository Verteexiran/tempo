import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { describe, it, expect, jest } from '@jest/globals'
import { fireEvent, render } from '@testing-library/react-native'
import { NavigationContainer } from '@react-navigation/native'
import React from 'react'

import { allScreenIds, ScreenIdMap, type ScreenId } from '../generated/screens'
import {
  getScreenConfig,
  getScreenTab,
  requiresAuth,
  requiresOnboardingComplete,
} from '../registry'

async function renderRegisteredScreen(Component: React.ComponentType<Record<string, never>>) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <NavigationContainer>
        <Component />
      </NavigationContainer>
    </QueryClientProvider>,
  )
}

jest.mock('lucide-react-native', () => ({
  Phone: () => null,
  Watch: () => null,
  Plus: () => null,
  ChevronRight: () => null,
  Activity: () => null,
  Heart: () => null,
  Moon: () => null,
  RotateCcw: () => null,
}))

describe('Screen Registry - ID Resolution', () => {
  it('defines all 80 screen IDs', () => {
    expect(Object.keys(ScreenIdMap)).toHaveLength(80)
    expect(allScreenIds).toHaveLength(80)
  })

  it('resolves every screen ID', () => {
    for (const id of allScreenIds) {
      expect(getScreenConfig(id)).toBeDefined()
    }
  })
})

describe('Screen Registry - real screens (not PlaceholderScreen)', () => {
  const onboardingScreenIds: ScreenId[] = [
    'A-00',
    'A-01',
    'A-02',
    'A-03',
    'A-04',
    'A-05',
    'A-06',
    'A-07',
    'A-08',
    'A-09',
    'A-10',
  ]

  it('registers a real screen component for A-00 through A-10', () => {
    for (const id of onboardingScreenIds) {
      const config = getScreenConfig(id)
      expect(config).toBeDefined()
      expect(config?.component).toBeDefined()
    }
  })

  it('renders real screen content for A-00 through A-10 (not placeholder)', async () => {
    for (const id of onboardingScreenIds) {
      const config = getScreenConfig(id)
      expect(config).toBeDefined()
      const Component = config?.component
      expect(Component).toBeDefined()
      if (!Component) continue
      const { getByTestId } = await renderRegisteredScreen(Component)
      expect(getByTestId(id)).toBeDefined()
    }
  })

  it('renders real content for the previously-missing screens', async () => {
    const cases: Array<[ScreenId, string]> = [
      ['A-06', 'save-profile'],
      ['A-09', 'dvc-03-row'],
      ['A-10', 'checkSource'],
      ['H-00', 'navigate-H-01'],
      ['H-06', 'sync-now'],
    ]
    for (const [id, realChildTestId] of cases) {
      const config = getScreenConfig(id)
      expect(config).toBeDefined()
      const Component = config?.component
      expect(Component).toBeDefined()
      if (!Component) continue
      const { getByTestId } = await renderRegisteredScreen(Component)
      expect(getByTestId(id)).toBeDefined()
      expect(getByTestId(realChildTestId)).toBeDefined()
    }
  })
})

describe('Screen Registry - Tab and guard mapping', () => {
  it('maps module roots to the five tabs', () => {
    expect(getScreenTab('H-00')).toBe('home')
    expect(getScreenTab('S-00')).toBe('health')
    expect(getScreenTab('AI-00')).toBe('assistant')
    expect(getScreenTab('F-00')).toBe('family')
    expect(getScreenTab('P-00')).toBe('profile')
  })

  it('maps auth and gated screens', () => {
    expect(requiresAuth('A-00')).toBe(false)
    expect(requiresOnboardingComplete('A-00')).toBe(false)
    expect(requiresAuth('S-03')).toBe(true)
  })

  it('unknown IDs are safe', () => {
    expect(getScreenTab('UNKNOWN' as unknown as ScreenId)).toBe('other')
  })
})
