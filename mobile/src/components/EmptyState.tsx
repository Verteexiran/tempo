import * as React from 'react'
import { StyleSheet, View, ViewStyle } from 'react-native'
import { AlertCircle, type LucideProps } from 'lucide-react-native'

import { Icon } from './Icon'
import { Text } from './Text'
import { Button } from './Button'

import { spacing, sizes } from '@/theme/tokens'
import { t } from '@/i18n/index'

interface EmptyStateProps {
  icon?: React.ComponentType<LucideProps>
  title?: string
  body?: string
  actionLabel?: string
  onAction?: () => void
  testID?: string
  style?: ViewStyle
}

/**
 * Empty state: explains what is missing and provides a safe next action.
 * Never shows zero for missing data.
 */
export function EmptyState({
  icon: IconComponent = AlertCircle,
  title = t('emptyState.title'),
  body = t('emptyState.body'),
  actionLabel = t('emptyState.action'),
  onAction,
  testID,
  style,
}: EmptyStateProps) {
  return (
    <View
      accessible
      accessibilityRole="none"
      accessibilityLabel={[title, body].filter(Boolean).join(t('common.separator'))}
      testID={testID}
      style={[styles.container, style]}>
      <View style={styles.iconWrapper}>
        <Icon icon={IconComponent} size={sizes.iconSize} color="subtle" />
      </View>
      <Text variant="h2" color="white" style={{ ...styles.title, textAlign: 'center' as const }}>
        {title}
      </Text>
      <Text
        variant="caption"
        color="muted"
        style={{ ...styles.body, textAlign: 'center' as const }}>
        {body}
      </Text>
      {onAction && actionLabel && (
        <Button
          variant="link"
          label={actionLabel}
          onPress={onAction}
          testID={`${testID ? `${testID}-` : ''}action`}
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
