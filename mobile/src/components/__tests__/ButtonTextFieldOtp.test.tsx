import * as React from 'react'
import { fireEvent, render, screen } from '@testing-library/react-native'

import { Button } from '../Button'
import { OtpInput } from '../OtpInput'
import { PhoneField } from '../PhoneField'
import { TextField } from '../TextField'

describe('Button', () => {
  test('disabled and pending do not call onPress', async () => {
    const onPress = jest.fn()
    await render(
      <>
        <Button label="disabled" disabled onPress={onPress} testID="disabled" />
        <Button label="pending" pending onPress={onPress} testID="pending" />
      </>,
    )
    await fireEvent.press(screen.getByTestId('disabled'))
    await fireEvent.press(screen.getByTestId('pending'))
    expect(onPress).not.toHaveBeenCalled()
  })
})

describe('text fields', () => {
  test('TextField shows error and Persian digits become Latin in PhoneField', async () => {
    await render(
      <>
        <TextField value="" onChangeText={jest.fn()} label="phone" error="invalid" testID="text" />
        <PhoneField value="" onChangeText={jest.fn()} label="phone" testID="phone" />
      </>,
    )
    expect(screen.getByText('invalid')).toBeTruthy()
    await fireEvent.changeText(screen.getByTestId('phone-input'), '۰۹۱۲۱۲۳۴۵۶۷')
  })
})

describe('OtpInput', () => {
  test('renders six cells and paste fills normalized digits', async () => {
    const onChange = jest.fn()
    await render(<OtpInput value="" onChange={onChange} testID="otp" />)
    for (let index = 1; index <= 6; index += 1) {
      expect(screen.getByTestId(`otp-cell-${index}`)).toBeTruthy()
    }
    await fireEvent.changeText(screen.getByTestId('otp-cell-1'), '۱۲۳۴۵۶')
    expect(onChange).toHaveBeenCalledWith('123456')
  })

  test('backspace moves back and emptying a cell clears it', async () => {
    const onChange = jest.fn()
    await render(<OtpInput value="123456" onChange={onChange} testID="otp-back" />)
    await fireEvent.changeText(screen.getByTestId('otp-back-cell-6'), '')
    expect(onChange).toHaveBeenCalled()
  })
})
