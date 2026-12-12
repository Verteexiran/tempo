import * as React from 'react'
import { Modal, StyleSheet, TouchableWithoutFeedback, View, ViewStyle } from 'react-native'

import { useBackHandler } from './_overlay'

import { colors, radii, sizes, spacing } from '@/theme/tokens'
import { t } from '@/i18n'

interface BottomSheetProps {
  visible: boolean
  onClose: () => void
  children: React.ReactNode
  testID?: string
  backdropClose?: boolean
  style?: ViewStyle
}

export function BottomSheet({
  visible,
  onClose,
  children,
  testID,
  backdropClose = true,
  style,
}: BottomSheetProps) {
  useBackHandler(onClose)

  const handleBackdropPress = () => {
    if (backdropClose) {
      onClose()
    }
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      accessibilityViewIsModal
      testID={testID}
      hardwareAccelerated>
      <TouchableWithoutFeedback
        accessible
        accessibilityLabel={t('a11y.bottomSheetCloseBackdrop')}
        accessibilityRole="button"
        onPress={handleBackdropPress}
        testID={`${testID ? `${testID}-` : ''}backdrop`}
        style={styles.backdrop}>
        <View style={[styles.container, style]}>
          <View
            accessible
            accessibilityRole="none"
            accessibilityLabel={t('a11y.bottomSheet')}
            style={[
              styles.sheet,
              {
                borderTopLeftRadius: radii.card,
                borderTopRightRadius: radii.card,
                height: sizes.bottomSheetHeight,
              },
            ]}>
            {children}
          </View>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  } as ViewStyle,
  container: {
    padding: spacing.screenPadding,
    paddingBottom: 40,
  } as ViewStyle,
  sheet: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
  } as ViewStyle,
})
