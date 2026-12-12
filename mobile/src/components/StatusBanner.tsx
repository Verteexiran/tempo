import * as React from 'react'
import { StyleSheet, TouchableOpacity, View, ViewStyle } from 'react-native'
import {
  ChevronLeft,
  AlertCircle,
  Info,
  CheckCircle,
  AlertTriangle,
  type LucideProps,
} from 'lucide-react-native'

import { Icon } from './Icon'
import { Text } from './Text'
import { useToastStore } from './useToast'

import { colors, radii, sizes, spacing, borderWidths } from '@/theme/tokens'
import { t } from '@/i18n'

export type ToastTone = 'success' | 'info' | 'warning' | 'error'

interface StatusBannerProps {
  toast?: { type: ToastTone; message: string; id?: string }
  onDismiss?: () => void
  testID?: string
  style?: ViewStyle
}

const toneIcon: Record<ToastTone, React.ComponentType<LucideProps>> = {
  success: CheckCircle,
  info: Info,
  warning: AlertTriangle,
  error: AlertCircle,
}

const toneColor: Record<ToastTone, keyof typeof colors> = {
  success: 'mint',
  info: 'subtle',
  warning: 'amber',
  error: 'danger',
}

export function StatusBanner({ toast: propToast, onDismiss, testID, style }: StatusBannerProps) {
  const { toasts, dismiss } = useToastStore((state) => ({
    toasts: state.toasts,
    dismiss: state.dismiss,
  }))

  const toast = propToast ?? toasts[toasts.length - 1]
  if (!toast) {
    return null
  }

  const IconComponent = toneIcon[toast.type]
  const colorName = toneColor[toast.type]

  const handleDismiss = () => {
    onDismiss?.()
    if (toast.id !== undefined) {
      dismiss(toast.id)
    }
  }

  return (
    <View
      accessible
      accessibilityRole="alert"
      accessibilityLabel={`${toast.type}${t('common.separator')}${toast.message}`}
      testID={testID}
      style={[styles.banner, { borderStartColor: colors[colorName] }, style]}>
      <View style={styles.iconContainer}>
        <Icon icon={IconComponent} size={sizes.iconSize} color={colorName} />
      </View>
      <View style={styles.body}>
        <Text variant="body" color="white" style={styles.message}>
          {toast.message}
        </Text>
      </View>
      <TouchableOpacity
        accessible
        accessibilityRole="button"
        accessibilityLabel={t('a11y.closeNotification')}
        onPress={handleDismiss}
        testID={`${testID ? `${testID}-` : ''}dismiss`}
        style={styles.dismiss}>
        <Icon icon={ChevronLeft} size={16} color="subtle" />
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: borderWidths.hairline,
    borderRadius: radii.tile,
    paddingHorizontal: sizes.toastPaddingHorizontal,
    paddingVertical: 10,
    height: sizes.toastHeight,
    borderColor: colors.hairline,
  } as ViewStyle,
  iconContainer: {
    marginEnd: spacing.controlGap,
  },
  body: {
    flex: 1,
  },
  message: {
    flex: 1,
  },
  dismiss: {
    padding: 4,
  },
})
