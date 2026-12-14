import { useMutation, useQuery } from '@tanstack/react-query'

import type { ConsentBatchRequest } from '@/services/api/services/consents'

import { getConsentState, updateConsents } from '@/services/api/services/consents'
import { advanceOnboarding } from '@/services/api/services/onboarding'

export function useA05ConsentState() {
  return useQuery({
    queryKey: ['consents', 'current'],
    queryFn: getConsentState,
  })
}

export function useSaveA05Consents() {
  return useMutation({
    mutationKey: ['consents', 'save', 'A-05'],
    mutationFn: async (payload: ConsentBatchRequest) => {
      const saved = await updateConsents(payload)
      await advanceOnboarding('profile')
      return saved
    },
  })
}
