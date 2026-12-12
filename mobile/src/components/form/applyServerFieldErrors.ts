import type { FieldValues, Path, UseFormReturn } from 'react-hook-form'

import { fa } from '@/i18n/fa'

export function applyServerFieldErrors<TValues extends FieldValues>(
  form: UseFormReturn<TValues>,
  error: unknown,
): boolean {
  if (typeof error !== 'object' || error === null) return false
  const fieldErrors: unknown = (error as { fieldErrors?: unknown }).fieldErrors
  if (typeof fieldErrors !== 'object' || fieldErrors === null) return false
  const known = Object.keys(form.getValues())
  let applied = false
  for (const key of Object.keys(fieldErrors)) {
    if (!known.includes(key)) continue
    form.setError(
      key as Path<TValues>,
      { type: 'server', message: fa.errors.invalidInput },
      { shouldFocus: !applied },
    )
    applied = true
  }
  return applied
}
