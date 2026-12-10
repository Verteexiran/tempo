import * as React from 'react'
import { Modal, StyleSheet, TouchableWithoutFeedback, View, ViewStyle } from 'react-native'

import { Button } from './Button'
import { Text } from './Text'
import { useBackHandler } from './_overlay'

import { colors, sizes, spacing, borderWidths } from '@/theme/tokens'
import { t } from '@/i18n/index'

export type ConfirmDialogVariant = 'default' | 'destructive'

interface ConfirmDialogProps {
  visible: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: ConfirmDialogVariant
  testID?: string
  accessibilityLabel?: string
}

export function ConfirmDialog({
  visible,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel,
  cancelLabel,
  variant = 'default',
  testID,
  accessibilityLabel,
}: ConfirmDialogProps) {
  useBackHandler(onClose)

  const handleBackdropPress = () => {
    onClose()
  }

  const confirmTone = variant === 'destructive' ? 'destructive' : 'primary'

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
        accessibilityLabel={accessibilityLabel ?? title}
        accessibilityRole="button"
        onPress={handleBackdropPress}
        testID={`${testID ? `${testID}-` : ''}backdrop`}
        style={styles.backdrop}>
        <View style={styles.container}>
          <View
            accessible
            accessibilityRole="none"
            accessibilityLabel={accessibilityLabel ?? title}
            style={[
              styles.dialog,
              {
                borderRadius: sizes.dialogBorderRadius,
                width: sizes.dialogWidth,
              },
            ]}>
            <Text
              variant="h2"
              color="white"
              style={styles.title}
              testID={`${testID ? `${testID}-` : ''}title`}>
              {title}
            </Text>
            <Text
              variant="caption"
              color="muted"
              style={styles.message}
              testID={`${testID ? `${testID}-` : ''}message`}>
              {message}
            </Text>
            <View style={styles.actions}>
              <Button
                variant="link"
                label={cancelLabel ?? t('dialog.cancel')}
                onPress={onClose}
                testID={`${testID ? `${testID}-` : ''}cancel`}
                accessibilityLabel={cancelLabel ?? t('dialog.cancel')}
              />
              <Button
                variant={confirmTone}
                label={confirmLabel ?? t('dialog.confirm')}
                onPress={onConfirm}
                testID={`${testID ? `${testID}-` : ''}confirm`}
                accessibilityLabel={confirmLabel ?? t('dialog.confirm')}
              />
            </View>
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
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.screenPadding,
  } as ViewStyle,
  container: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  } as ViewStyle,
  dialog: {
    backgroundColor: colors.surface,
    borderWidth: borderWidths.hairline,
    borderColor: colors.hairline,
    padding: sizes.dialogPadding,
    gap: spacing.rowGap,
  } as ViewStyle,
  title: {
    marginBottom: 4,
  },
  message: {
    marginBottom: spacing.sectionGap / 2,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.controlGap,
  },
})
