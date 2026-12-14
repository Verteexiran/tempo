// TEMPO: Profile form hook with zod validation
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { toLatinDigits } from '@/i18n/digits'
import { t } from '@/i18n'

// Age bounds as named constants
export const MIN_AGE = 0
export const MAX_AGE = 120

// Schema for display name (required, max 60 chars)
const displayNameSchema = z
  .string()
  .min(1, t('a06.displayNameRequired'))
  .max(60, t('a06.displayNameMaxLength'))

// Schema for birth date (Jalali input, validated as real date not future)
// Accepts format yyyy/mm/dd or yyyy-mm-dd with / or -
// Validates date is not in future and within age bounds
const birthDateSchema = z
  .string()
  .refine(
    (val) => {
      if (!val) return true
      const normalized = val.replace(/[/-]/g, '-')
      const parts = normalized.split('-').map((p) => parseInt(p, 10))
      if (parts.length !== 3) return false
      const [year, month, day] = parts
      if (year === undefined || month === undefined || day === undefined) return false
      if (year < MIN_AGE || year > new Date().getFullYear() + 5) return false
      if (month < 1 || month > 12) return false
      if (day < 1 || day > 31) return false
      return true
    },
    { message: t('a06.birthDateErrorInvalid') },
  )
  .refine(
    (val) => {
      if (!val) return true
      const normalized = val.replace(/[/-]/g, '-')
      const parts = normalized.split('-').map((p) => parseInt(p, 10))
      if (parts.length !== 3) return true
      const [year, month, day] = parts
      if (year === undefined || month === undefined || day === undefined) return true
      const today = new Date()
      if (year > today.getFullYear()) return false
      if (year === today.getFullYear() && month > today.getMonth() + 1) return false
      if (year === today.getFullYear() && month === today.getMonth() + 1 && day > today.getDate())
        return false
      return true
    },
    { message: t('a06.birthDateErrorFuture') },
  )

export type ProfileFormValues = z.infer<typeof ProfileFormSchema>
export type ProfileSexSelection = 'not_selected' | NonNullable<ProfileFormValues['profileSex']>

export const ProfileFormSchema = z.object({
  profileName: displayNameSchema,
  profileBirth: birthDateSchema.nullable().optional().default(null),
  profileSex: z
    .enum(['male', 'female', 'other', 'prefer_not_to_say'])
    .nullable()
    .optional()
    .default(null),
})

export interface ProfileFormErrors {
  profileName?: string
  profileBirth?: string
  profileSex?: string
}

export function useProfileForm(initialValues?: ProfileFormValues) {
  const control = useForm<ProfileFormValues>({
    defaultValues: {
      profileName: initialValues?.profileName ?? '',
      profileBirth: initialValues?.profileBirth ?? '',
      profileSex: initialValues?.profileSex ?? null,
    },
    mode: 'onChange' as const,
  })

  const onNameChange = (value: string) => {
    control.setValue('profileName', value)
  }

  // Handle birth date input normalization (Persian/Arabic digits to Latin, separator handling)
  const onBirthDateChange = (value: string) => {
    if (!value) {
      control.setValue('profileBirth', null)
      return
    }
    let normalized = toLatinDigits(value)
    normalized = normalized.replace(/[/]/g, '-').replace(/[‑‐]/g, '-')
    control.setValue('profileBirth', normalized)
  }

  // Handle sex selection
  const onSexChange = (value: ProfileSexSelection) => {
    control.setValue('profileSex', value === 'not_selected' ? null : value)
  }

  // createPayload for saving - validates and returns form values
  const createPayload = (): ProfileFormValues | null => {
    const { profileName, profileBirth, profileSex } = control.getValues()
    if (!profileName || profileName.trim() === '') {
      control.setError('profileName', { message: t('a06.displayNameRequired') })
      return null
    }
    if (profileBirth) {
      const normalized = toLatinDigits(profileBirth).replace(/[/]/g, '-').replace(/[‑‐]/g, '-')
      const parts = normalized.split('-').map((p) => parseInt(p, 10))
      const [year, month, day] = parts
      if (
        parts.length !== 3 ||
        year === undefined ||
        month === undefined ||
        day === undefined ||
        isNaN(year) ||
        isNaN(month) ||
        isNaN(day)
      ) {
        control.setError('profileBirth', { message: t('a06.birthDateErrorInvalid') })
        return null
      }
      if (year < MIN_AGE || year > new Date().getFullYear() - MIN_AGE) {
        control.setError('profileBirth', { message: t('a06.birthDateErrorAge') })
        return null
      }
    }
    return control.getValues()
  }

  return {
    control,
    ...control.register,
    ...control.watch(),
    onNameChange,
    onBirthDateChange,
    onSexChange,
    createPayload,
    formErrors: {
      profileName: control.formState.errors.profileName?.message,
      profileBirth: control.formState.errors.profileBirth?.message,
      profileSex: control.formState.errors.profileSex?.message,
    },
    isValid: control.formState.isValid,
    isPending: control.formState.isSubmitting,
  }
}
