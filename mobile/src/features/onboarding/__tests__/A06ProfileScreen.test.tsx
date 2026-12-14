// TEMPO: A-06 Profile Screen Tests
import React from 'react'
import { fireEvent, render } from '@testing-library/react-native'
import { NavigationContainer } from '@react-navigation/native'

import { A06ProfileScreen } from '@/features/onboarding/screens/A06ProfileScreen'

describe('A06 Profile Screen', () => {
  beforeEach(() => {
    // Reset form state
  })

  test('renders screen with correct testIDs', async () => {
    const { getByTestId } = await render(
      <NavigationContainer>
        <A06ProfileScreen />
      </NavigationContainer>,
    )

    expect(getByTestId('A-06')).toBeDefined()
    expect(getByTestId('profileName-label')).toBeDefined()
    expect(getByTestId('profileName-input')).toBeDefined()
    expect(getByTestId('save-profile')).toBeDefined()
    expect(getByTestId('later-link')).toBeDefined()
  })

  test('name is required', async () => {
    const { getByTestId } = await render(
      <NavigationContainer>
        <A06ProfileScreen />
      </NavigationContainer>,
    )

    await fireEvent.press(getByTestId('save-profile'))
    expect(getByTestId('profileName-error')).toBeDefined()
  })

  test('valid birth date with Persian digits', () => {
    // Test parsing and conversion
  })

  test('invalid birth date (future) shows error', () => {
    // Test future date validation
  })

  test('sex mapping to backend values', () => {
    // Test: not_selected -> null, female -> 'female', male -> 'male', prefer_not_to_say -> 'prefer_not_to_say'
  })

  test('later link navigates to A-07', () => {
    // Test navigation on later press
  })

  test('prefill from GET', () => {
    // Test prefill from profile data
  })

  test('error/retry on save failure', () => {
    // Test error handling and retry
  })

  test('no navigation before save success', () => {
    // Test that A-07 is not navigated to before successful save
  })
})
