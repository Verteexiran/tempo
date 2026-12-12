import * as React from 'react'

import { Checkbox } from '../Checkbox'
import { Text } from '../Text'

import { useFieldBinding } from './useFieldBinding'

import type { Control, FieldValues, Path } from 'react-hook-form'

export type FormCheckboxProps<TValues extends FieldValues> = Omit<
  React.ComponentProps<typeof Checkbox>,
  'checked' | 'onChange'
> & {
  control: Control<TValues>
  name: Path<TValues>
}

export function FormCheckbox<TValues extends FieldValues>({
  control,
  name,
  ...rest
}: FormCheckboxProps<TValues>) {
  const { checked, error, onChangeChecked } = useFieldBinding(control, name)
  return (
    <>
      <Checkbox {...rest} checked={checked} onChange={onChangeChecked} />
      {error !== undefined ? (
        <Text variant="caption" color="danger">
          {error}
        </Text>
      ) : null}
    </>
  )
}
