// Shared overlay helpers: Android hardware-back handling and focus trapping
// for modal surfaces (BottomSheet, ConfirmDialog).
import { BackHandler, Platform } from 'react-native'

/**
 * Wire the Android hardware back button to `onClose`. Returns a cleanup
 * function. No-op on iOS.
 */
export function useBackHandler(onClose: () => void): () => void {
  const handleBack = (): boolean => {
    onClose()
    return true // prevent default (app exit)
  }

  if (Platform.OS === 'android') {
    const subscription = BackHandler.addEventListener('hardwareBackPress', handleBack)
    return () => subscription.remove()
  }
  return () => undefined
}

/**
 * Props shared by focus-trapped modal overlays.
 */
export interface OverlayProps {
  visible: boolean
  onClose: () => void
  testID?: string
  accessibilityLabel?: string
}
