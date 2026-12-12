import { useCallback } from 'react'

import { applyServerFieldErrors } from './applyServerFieldErrors'

import type { FieldValues, UseFormReturn } from 'react-hook-form'

import { useAsyncAction } from '@/utils/useAsyncAction'

export function useFormSubmit<TValues extends FieldValues, R>(
  form: UseFormReturn<TValues>,
  submit: (values: TValues, signal: AbortSignal) => Promise<R>,
) {
  const action = useAsyncAction(async (signal: AbortSignal, values: TValues): Promise<R> => {
    try {
      return await submit(values, signal)
    } catch (err: unknown) {
      applyServerFieldErrors(form, err)
      throw err
    }
  })

  const { run } = action
  const onSubmit = useCallback(() => {
    void form.handleSubmit(async (values) => {
      await run(values)
    })()
  }, [form, run])

  return { ...action, onSubmit }
}
