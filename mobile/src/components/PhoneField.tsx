import * as React from 'react'

import { TextField, TextFieldProps } from './TextField'

/** Phone number field: phone-pad keyboard, Persian/Arabic digits normalized to
 * Latin, digits laid out LTR inside the RTL screen. */
export function PhoneField(
  props: Omit<TextFieldProps, 'keyboardType' | 'normalizeDigits' | 'inputContainerStyle'> & {
    value: string
    onChangeText: (text: string) => void
  },
) {
  return (
    <TextField
      {...props}
      keyboardType="phone-pad"
      normalizeDigits
      inputContainerStyle={{ direction: 'ltr' }}
    />
  )
}

export type { TextFieldProps }
