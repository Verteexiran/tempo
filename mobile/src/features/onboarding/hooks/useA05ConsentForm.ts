import { useEffect, useState } from 'react'

import type {
  ConsentBatchRequest,
  ConsentStateResponse,
  ConsentType,
} from '@/services/api/services/consents'

export const consentTypes: readonly ConsentType[] = [
  'account_terms',
  'health_data',
  'device_data',
  'ai_processing',
  'notifications',
  'family_sharing',
]

export const optionalConsents = [
  {
    type: 'health_data',
    title: 'a05.healthDataTitle',
    description: 'a05.healthDataPurpose',
  },
  {
    type: 'device_data',
    title: 'a05.deviceConnectionTitle',
    description: 'a05.deviceConnectionPurpose',
  },
  {
    type: 'ai_processing',
    title: 'a05.aiAnalysisTitle',
    description: 'a05.aiAnalysisPurpose',
  },
  {
    type: 'notifications',
    title: 'a05.notificationsTitle',
    description: 'a05.notificationsPurpose',
  },
  {
    type: 'family_sharing',
    title: 'a05.familySharingTitle',
    description: 'a05.familySharingPurpose',
  },
] as const

export type ConsentSelections = Record<ConsentType, boolean>

const emptySelections: ConsentSelections = {
  account_terms: false,
  health_data: false,
  device_data: false,
  ai_processing: false,
  notifications: false,
  family_sharing: false,
}

function consentDecision(
  granted: boolean,
  documentVersion: number,
  purpose: string,
): ConsentBatchRequest['decisions'][ConsentType] {
  return {
    decision: granted ? 'granted' : 'revoked',
    document_version: documentVersion,
    purpose,
    scope: {},
  }
}

function hasAllDocumentVersions(
  versions: Partial<Record<ConsentType, number>>,
): versions is Record<ConsentType, number> {
  return consentTypes.every((type) => typeof versions[type] === 'number')
}

export function useA05ConsentForm(response?: ConsentStateResponse) {
  const [selections, setSelections] = useState<ConsentSelections>(emptySelections)
  const [documentVersions, setDocumentVersions] = useState<Partial<Record<ConsentType, number>>>({})
  const [termsRequiredError, setTermsRequiredError] = useState(false)
  const [versionsUnavailable, setVersionsUnavailable] = useState(false)

  useEffect(() => {
    if (!response) return
    const state = response.state
    setSelections({
      account_terms: state.account_terms?.decision === 'granted',
      health_data: state.health_data?.decision === 'granted',
      device_data: state.device_data?.decision === 'granted',
      ai_processing: state.ai_processing?.decision === 'granted',
      notifications: state.notifications?.decision === 'granted',
      family_sharing: state.family_sharing?.decision === 'granted',
    })

    const versions: Partial<Record<ConsentType, number>> = {}
    for (const type of consentTypes) {
      const currentDocument = response.documents
        ?.filter((document) => document.type === type)
        .sort((left, right) => right.version - left.version)[0]
      const version = currentDocument?.version ?? state[type]?.document_version
      if (version !== undefined) versions[type] = version
    }
    setDocumentVersions(versions)
  }, [response])

  const updateSelection = (type: ConsentType, value: boolean) => {
    setSelections((current) => ({ ...current, [type]: value }))
    if (type === 'account_terms' && value) setTermsRequiredError(false)
  }

  const createPayload = (): ConsentBatchRequest | null => {
    setTermsRequiredError(false)
    setVersionsUnavailable(false)
    if (!selections.account_terms) {
      setTermsRequiredError(true)
      return null
    }
    if (!hasAllDocumentVersions(documentVersions)) {
      setVersionsUnavailable(true)
      return null
    }

    return {
      source_screen_id: 'A-05',
      decisions: {
        account_terms: consentDecision(
          selections.account_terms,
          documentVersions.account_terms,
          'required',
        ),
        health_data: consentDecision(
          selections.health_data,
          documentVersions.health_data,
          'health_data',
        ),
        device_data: consentDecision(
          selections.device_data,
          documentVersions.device_data,
          'device_data',
        ),
        ai_processing: consentDecision(
          selections.ai_processing,
          documentVersions.ai_processing,
          'ai_processing',
        ),
        notifications: consentDecision(
          selections.notifications,
          documentVersions.notifications,
          'notifications',
        ),
        family_sharing: consentDecision(
          selections.family_sharing,
          documentVersions.family_sharing,
          'family_sharing',
        ),
      },
    }
  }

  return {
    selections,
    updateSelection,
    termsRequiredError,
    versionsUnavailable,
    createPayload,
  }
}
