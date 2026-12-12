import * as React from 'react'

import { RadioRow } from '../RadioRow'
import { Text } from '../Text'

import { useFieldBinding } from './useFieldBinding'

import type { Control, FieldValues, Path } from 'react-hook-form'

export type FormSelectProps<TValues extends FieldValues> = {
  control: Control<TValues>
  name: Path<TValues>
  options: ReadonlyArray<{ value: string; label: string; testID?: string }>
  label: string
  testID?: string
}

export function FormSelect<TValues extends FieldValues>({
  control,
  name,
  options,
  label,
  testID,
}: FormSelectProps<TValues>) {
  const { text, error, onChangeText } = useFieldBinding(control, name)
  return (
    <>
      <Text variant="caption" color="muted" testID={testID ? `${testID}-label` : undefined}>
        {label}
      </Text>
      {options.map((option) => (
        <RadioRow
          key={option.value}
          value={option.value}
          selectedValue={text}
          onSelect={onChangeText}
          label={option.label}
          testID={option.testID ?? (testID ? `${testID}-${option.value}` : undefined)}
        />
      ))}
      {error !== undefined ? (
        <Text variant="caption" color="danger" testID={testID ? `${testID}-error` : undefined}>
          {error}
        </Text>
      ) : null}
    </>
  )
}
