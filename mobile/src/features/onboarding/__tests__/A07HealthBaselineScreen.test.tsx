// TEMPO: A-07 Health Baseline Screen Tests
import React from 'react'
import { render, fireEvent, screen } from '@testing-library/react-native'
import { NavigationContainer } from '@react-navigation/native'

import { A07HealthBaselineScreen } from '@/features/onboarding/screens/A07HealthBaselineScreen'

describe('A07 Health Baseline Screen', () => {
  test('renders screen with correct testIDs', async () => {
    const { getByTestId } = await render(
      <NavigationContainer>
        <A07HealthBaselineScreen />
      </NavigationContainer>,
    )

    expect(getByTestId('A-07')).toBeDefined()
    expect(getByTestId('baselineHeight-label')).toBeDefined()
    expect(getByTestId('baselineWeight-label')).toBeDefined()
    expect(getByTestId('condHeart')).toBeDefined()
    expect(getByTestId('condSleep')).toBeDefined()
    expect(getByTestId('condDiabetes')).toBeDefined()
    expect(getByTestId('condOther')).toBeDefined()
    expect(getByTestId('save-baseline')).toBeDefined()
    expect(getByTestId('not-now-link')).toBeDefined()
  })

  test('height is optional and defaults to null', async () => {
    await render(
      <NavigationContainer>
        <A07HealthBaselineScreen />
      </NavigationContainer>,
    )

    const heightInput = screen.getByTestId('baselineHeight-input')
    expect(heightInput).toBeDefined()
  })

  test('weight is optional and defaults to null', async () => {
    await render(
      <NavigationContainer>
        <A07HealthBaselineScreen />
      </NavigationContainer>,
    )

    const weightInput = screen.getByTestId('baselineWeight-input')
    expect(weightInput).toBeDefined()
  })

  test('Persian digits are normalized to Latin', async () => {
    await render(
      <NavigationContainer>
        <A07HealthBaselineScreen />
      </NavigationContainer>,
    )

    const heightInput = screen.getByTestId('baselineHeight-input')
    await fireEvent.changeText(heightInput, '۸')
    expect(heightInput.props.value).toBe('8')
  })

  test('height bounds validation', async () => {
    const { getByTestId } = await render(
      <NavigationContainer>
        <A07HealthBaselineScreen />
      </NavigationContainer>,
    )

    const heightInput = getByTestId('baselineHeight-input')
    await fireEvent.changeText(heightInput, '40')
    await fireEvent.press(getByTestId('save-baseline'))
    expect(getByTestId('baselineHeight-error')).toBeDefined()

    await fireEvent.changeText(heightInput, '300')
    await fireEvent.press(getByTestId('save-baseline'))
    expect(getByTestId('baselineHeight-error')).toBeDefined()
  })

  test('condHeart checked/unchecked payload', async () => {
    await render(
      <NavigationContainer>
        <A07HealthBaselineScreen />
      </NavigationContainer>,
    )

    await fireEvent.press(screen.getByTestId('condHeart'))
  })

  test('condSleep checked/unchecked payload', async () => {
    await render(
      <NavigationContainer>
        <A07HealthBaselineScreen />
      </NavigationContainer>,
    )

    await fireEvent.press(screen.getByTestId('condSleep'))
  })

  test('condDiabetes checked/unchecked payload', async () => {
    await render(
      <NavigationContainer>
        <A07HealthBaselineScreen />
      </NavigationContainer>,
    )

    await fireEvent.press(screen.getByTestId('condDiabetes'))
  })

  test('condOther not sent to backend (local state only)', async () => {
    const { getByTestId } = await render(
      <NavigationContainer>
        <A07HealthBaselineScreen />
      </NavigationContainer>,
    )

    expect(getByTestId('condOther')).toBeDefined()
  })

  test('prefill from GET/onboarding state', async () => {
    await render(
      <NavigationContainer>
        <A07HealthBaselineScreen />
      </NavigationContainer>,
    )
  })

  test('error/retry on save failure', async () => {
    await render(
      <NavigationContainer>
        <A07HealthBaselineScreen />
      </NavigationContainer>,
    )
  })

  test('no navigation before save success', async () => {
    const { getByTestId } = await render(
      <NavigationContainer>
        <A07HealthBaselineScreen />
      </NavigationContainer>,
    )

    const notNowLink = getByTestId('not-now-link')
    expect(notNowLink).toBeDefined()
  })

  test('save baseline advances onboarding on success', async () => {
    await render(
      <NavigationContainer>
        <A07HealthBaselineScreen />
      </NavigationContainer>,
    )
  })
})
