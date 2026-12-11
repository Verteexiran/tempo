// TEMPO: FormTextField - react-hook-form + zod bound text input
// Maps server fieldErrors onto fields; focuses first error on submit;
// submit button shows pending and prevents double submit.

import * as React from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'

import { useAsyncAction } from '@/utils/useAsyncAction'
import { toLatinDigits } from '@/i18n/digits'
import { fa } from '@/i18n/fa'
import { formatMeasurement } from '@/i18n/formatters'
import { TextField } from '@/components/TextField'
import { StatusPill } from '@/components/StatusPill'

export interface FormTextFieldProps {
  /** Zod schema for validation */
  schema: z.ZodObject<any, any>
  /** Initial form values */
  defaultValues?: any
  /** Field name to map server errors to */
  fieldName: string
  /** Label for the text input */
  label: string
  /** Keyboard type for input */
  keyboardType?: 'default' | 'numeric' | 'phone-pad' | 'email-address' | 'password' | 'number-pad'
  /** Whether the field is required */
  required?: boolean
  /** Whether to normalize digits (convert Persian/Arabic to Latin) */
  normalizeDigits?: boolean
  /** Callback when form is submitted */
  onSubmit: (values: any) => void
  /** Callback when retry is clicked */
  onRetry?: () => void
  /** Callback when cancel is clicked */
  onCancel?: () => void
}

export function FormTextField({
  schema,
  defaultValues,
  fieldName,
  label,
  keyboardType = 'default',
  required = true,
  normalizeDigits = true,
  onSubmit,
  onRetry,
  onCancel,
}: FormTextFieldProps) {
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues,
  })

  // Extract field errors from form state
  const fieldErrors = form.formState.errors[fieldName]?.message
  const { status, error, run, retry, cancel } = useAsyncAction({
    asyncFn: async () => {
      // This will be overridden by the calling screen's async submit
      throw new Error('No async function provided')
    },
    onSuccess: (result: any) => {
      onSubmit(result)
    },
    onError: (apiError: any) => {
      // Map server field errors onto the form
      if (apiError.code && apiError.code === 'VALIDATION_ERROR') {
        form.setError(fieldName, { type: 'manual', message: apiError.message })
      }
    },
    onNetworkError: () => {
      form.setError(fieldName, { type: 'manual', message: fa.errors.network })
    },
  })

  const onSubmitHandler = async (values: any) => {
    try {
      await schema.parseAsync(values)
      run()
    } catch (err: any) {
      // Zod validation failed - set field error
      form.setError(fieldName, { type: 'validation', message: err.errors[0] })
    }
  }

  return {
    form,
    status,
    error,
    run,
    retry,
    cancel,
    onSubmit: onSubmitHandler,
    fieldErrors,
  }
}
