// TEMPO: FormSelect - react-hook-form + zod bound select
// Maps server fieldErrors onto the select field.

import * as React from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'

import { fa } from '@/i18n/fa'

export interface FormSelectOption {
  value: string
  label: string
}

export interface FormSelectProps {
  /** Zod schema for validation */
  schema: z.ZodObject<any, any>
  /** Initial form values */
  defaultValues?: any
  /** Field name to map server errors to */
  fieldName: string
  /** Label for the select */
  label: string
  /** Options for the select */
  options: FormSelectOption[]
  /** Whether the field is required */
  required?: boolean
  /** Callback when form is submitted */
  onSubmit: (values: any) => void
}

/** Select component bound to react-hook-form + zod */
export function FormSelect({
  schema,
  defaultValues,
  fieldName,
  label,
  options,
  required = false,
  onSubmit,
}: FormSelectProps) {
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues,
  })

  const onSubmitHandler = async (values: any) => {
    try {
      await schema.parseAsync(values)
      onSubmit(values)
    } catch (err: any) {
      // Zod validation failed - set field error
      form.setError(fieldName, { type: 'validation', message: err.errors[0] })
    }
  }

  return {
    form,
    onSubmit: onSubmitHandler,
    fieldName,
    label,
    required,
    options,
  }
}
