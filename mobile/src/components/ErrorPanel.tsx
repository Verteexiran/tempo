import * as React from 'react'
import { StyleSheet, View, ViewStyle } from 'react-native'
import { AlertCircle } from 'lucide-react-native'

import { Button } from './Button'
import { Text } from './Text'
import { Icon } from './Icon'

import { spacing, sizes } from '@/theme/tokens'
import { t } from '@/i18n/index'

interface ErrorPanelProps {
  message?: string
  title?: string
  onRetry?: () => void
  retryLabel?: string
  testID?: string
  style?: ViewStyle
}

/**
 * Error panel: explains what failed and offers a retry path.
 * Never claims success before the authoritative layer confirms it.
 */
export function ErrorPanel({
  message = t('errorPanel.message'),
  title = t('errorPanel.title'),
  onRetry,
  retryLabel = t('errorPanel.retry'),
  testID,
  style,
}: ErrorPanelProps) {
  return (
    <View
      accessible
      accessibilityRole="alert"
      accessibilityLabel={[title, message].filter(Boolean).join(t('common.separator'))}
      testID={testID}
      style={[styles.container, style]}>
      <View style={styles.iconWrapper}>
        <Icon icon={AlertCircle} size={sizes.iconSize} color="danger" />
      </View>
      <Text variant="h2" color="white" style={{ ...styles.title, textAlign: 'center' as const }}>
        {title}
      </Text>
      <Text
        variant="caption"
        color="muted"
        style={{ ...styles.body, textAlign: 'center' as const }}>
        {message}
      </Text>
      {onRetry && retryLabel && (
        <Button
          variant="secondary"
          label={retryLabel}
          onPress={onRetry}
          testID={`${testID ? `${testID}-` : ''}retry`}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.screenPadding,
    gap: spacing.controlGap,
  } as ViewStyle,
  iconWrapper: {
    marginBottom: spacing.controlGap,
  },
  title: {
    marginBottom: 4,
  },
  body: {
    textAlign: 'center',
  },
})
