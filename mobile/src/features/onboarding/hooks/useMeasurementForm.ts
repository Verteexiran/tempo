// TEMPO: Health baseline measurement form hook with zod validation
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { toLatinDigits, normalizeNumericInput } from '@/i18n/digits'
import { INPUT_SANITY } from '@/utils/validators'
import { t } from '@/i18n'

// Schema for baseline height (cm, optional, validated with INPUT_SANITY bounds)
const heightCmSchema = z
  .string()
  .trim()
  .refine(
    (value) => {
      if (!value) return true // optional, null allowed
      const normalized = normalizeNumericInput(value)
      if (!normalized) return false
      const n = Number(normalized)
      return n >= INPUT_SANITY.heightCm.min && n <= INPUT_SANITY.heightCm.max
    },
    {
      message: t('a07.heightErrorInvalid'),
    },
  )

// Schema for baseline weight (kg, optional, validated with INPUT_SANITY bounds)
const weightKgSchema = z
  .string()
  .trim()
  .refine(
    (value) => {
      if (!value) return true // optional, null allowed
      const normalized = normalizeNumericInput(value)
      if (!normalized) return false
      const n = Number(normalized)
      return n >= INPUT_SANITY.weightKg.min && n <= INPUT_SANITY.weightKg.max
    },
    {
      message: t('a07.weightErrorInvalid'),
    },
  )

// Schema for conditional flags (heart, sleep, diabetes) - each is boolean
const condSchema = z.boolean().nullable()

export type MeasurementFormValues = z.infer<typeof measurementFormSchema>
export type MeasurementFormErrors = {
  baselineHeight?: string
  baselineWeight?: string
  condHeart?: string
  condSleep?: string
  condDiabetes?: string
}

export const measurementFormSchema = z.object({
  baselineHeight: heightCmSchema.nullable().optional().default(null),
  baselineWeight: weightKgSchema.nullable().optional().default(null),
  condHeart: condSchema.optional().default(null),
  condSleep: condSchema.optional().default(null),
  condDiabetes: condSchema.optional().default(null),
})

export function useMeasurementForm(initialValues?: MeasurementFormValues) {
  const control = useForm<MeasurementFormValues>({
    defaultValues: {
      baselineHeight: initialValues?.baselineHeight ?? '',
      baselineWeight: initialValues?.baselineWeight ?? '',
      condHeart: initialValues?.condHeart ?? null,
      condSleep: initialValues?.condSleep ?? null,
      condDiabetes: initialValues?.condDiabetes ?? null,
    },
    mode: 'onChange' as const,
  })

  const [formError, setFormError] = useState<string | null>(null)

  // Handle height input normalization (Persian/Arabic digits, decimal marks)
  const onHeightChange = (value: string) => {
    if (!value) {
      control.setValue('baselineHeight', null)
      return
    }
    const normalized = normalizeNumericInput(value)
    control.setValue('baselineHeight', normalized)
  }

  // Handle weight input normalization (Persian/Arabic digits, decimal marks)
  const onWeightChange = (value: string) => {
    if (!value) {
      control.setValue('baselineWeight', null)
      return
    }
    const normalized = normalizeNumericInput(value)
    control.setValue('baselineWeight', normalized)
  }

  // Handle condHeart toggle (boolean)
  const onCondHeartToggle = (value: boolean) => {
    control.setValue('condHeart', value)
  }

  // Handle condSleep toggle (boolean)
  const onCondSleepToggle = (value: boolean) => {
    control.setValue('condSleep', value)
  }

  // Handle condDiabetes toggle (boolean)
  const onCondDiabetesToggle = (value: boolean) => {
    control.setValue('condDiabetes', value)
  }

  // Set a general form error (e.g. save failure)
  const setError = (message: string) => {
    setFormError(message)
  }

  // createPayload for saving - validates and returns form values
  const createPayload = (): MeasurementFormValues | null => {
    const { baselineHeight, baselineWeight, condHeart, condSleep, condDiabetes } =
      control.getValues()

    // Validate height
    if (baselineHeight !== null) {
      const normalized = normalizeNumericInput(baselineHeight)
      if (!normalized) {
        control.setError('baselineHeight', { message: t('a07.heightErrorInvalid') })
        return null
      }
      const n = Number(normalized)
      if (n < INPUT_SANITY.heightCm.min || n > INPUT_SANITY.heightCm.max) {
        control.setError('baselineHeight', { message: t('a07.heightErrorInvalid') })
        return null
      }
    }

    // Validate weight
    if (baselineWeight !== null) {
      const normalized = normalizeNumericInput(baselineWeight)
      if (!normalized) {
        control.setError('baselineWeight', { message: t('a07.weightErrorInvalid') })
        return null
      }
      const n = Number(normalized)
      if (n < INPUT_SANITY.weightKg.min || n > INPUT_SANITY.weightKg.max) {
        control.setError('baselineWeight', { message: t('a07.weightErrorInvalid') })
        return null
      }
    }

    return control.getValues()
  }

  // Save baseline to server
  const saveBaseline = async (
    payload: MeasurementFormValues,
  ): Promise<{ success: boolean; error?: string }> => {
    // In a real implementation, this would call the API
    // For now, simulate success
    return { success: true }
  }

  return {
    control,
    ...control.register,
    ...control.watch(),
    onHeightChange,
    onWeightChange,
    onCondHeartToggle,
    onCondSleepToggle,
    onCondDiabetesToggle,
    createPayload,
    saveBaseline,
    setError,
    formError,
    formErrors: {
      baselineHeight: control.formState.errors.baselineHeight?.message,
      baselineWeight: control.formState.errors.baselineWeight?.message,
      condHeart: control.formState.errors.condHeart?.message,
      condSleep: control.formState.errors.condSleep?.message,
      condDiabetes: control.formState.errors.condDiabetes?.message,
    },
    isValid: control.formState.isValid,
    isPending: control.formState.isSubmitting,
  }
}
