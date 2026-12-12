import * as React from 'react'

import { PhoneField } from '../PhoneField'

import { useFieldBinding } from './useFieldBinding'

import type { Control, FieldValues, Path } from 'react-hook-form'

export type FormPhoneFieldProps<TValues extends FieldValues> = Omit<
  React.ComponentProps<typeof PhoneField>,
  'value' | 'onChangeText' | 'error'
> & {
  control: Control<TValues>
  name: Path<TValues>
}

export function FormPhoneField<TValues extends FieldValues>({
  control,
  name,
  ...rest
}: FormPhoneFieldProps<TValues>) {
  const { text, error, onChangeText } = useFieldBinding(control, name)
  return (
    <PhoneField
      {...rest}
      value={text}
      onChangeText={onChangeText}
      {...(error !== undefined ? { error } : {})}
    />
  )
}
