import { describe, it, expect } from '@jest/globals'

import { allScreenIds, ScreenIdMap, type ScreenId } from '../generated/screens'
import {
  getScreenConfig,
  getScreenTab,
  requiresAuth,
  requiresOnboardingComplete,
} from '../registry'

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
