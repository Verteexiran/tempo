import * as React from 'react'

import { TextField, type TextFieldProps } from '../TextField'

import { useFieldBinding } from './useFieldBinding'

import type { Control, FieldValues, Path } from 'react-hook-form'

export type FormTextFieldProps<TValues extends FieldValues> = Omit<
  TextFieldProps,
  'value' | 'onChangeText' | 'error'
> & {
  control: Control<TValues>
  name: Path<TValues>
}

export function FormTextField<TValues extends FieldValues>({
  control,
  name,
  ...rest
}: FormTextFieldProps<TValues>) {
  const { text, error, onChangeText } = useFieldBinding(control, name)
  return (
    <TextField
      {...rest}
      value={text}
      onChangeText={onChangeText}
      {...(error !== undefined ? { error } : {})}
    />
  )
}
