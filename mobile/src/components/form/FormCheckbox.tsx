// TEMPO: FormCheckbox - react-hook-form + zod bound checkbox
// Maps server fieldErrors onto the checkbox.

import * as React from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'

import { fa } from '@/i18n/fa'

export interface FormCheckboxProps {
  /** Zod schema for validation */
  schema: z.ZodObject<any, any>
  /** Initial form values */
  defaultValues?: any
  /** Field name to map server errors to */
  fieldName: string
  /** Label for the checkbox */
  label: string
  /** Whether the field is required */
  required?: boolean
  /** Callback when form is submitted */
  onSubmit: (values: any) => void
}

/** Checkbox component bound to react-hook-form + zod */
export function FormCheckbox({
  schema,
  defaultValues,
  fieldName,
  label,
  required = false,
  onSubmit,
}: FormCheckboxProps) {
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
  }
}
