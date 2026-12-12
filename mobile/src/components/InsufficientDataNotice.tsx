import * as React from 'react'
import { StyleSheet, View, ViewStyle } from 'react-native'

import { Text } from './Text'

import { t } from '@/i18n/index'

interface InsufficientDataNoticeProps {
  title?: string
  body?: string
  testID?: string
  style?: ViewStyle
}

/**
 * Explains why a value is not available. Missing data is not zero.
 */
export function InsufficientDataNotice({
  title = t('insufficientData.title'),
  body = t('insufficientData.body'),
  testID,
  style,
}: InsufficientDataNoticeProps) {
  return (
    <View
      accessible
      accessibilityRole="none"
      accessibilityLabel={[title, body].filter(Boolean).join(t('common.separator'))}
      testID={testID}
      style={[styles.container, style]}>
      <Text variant="caption" color="subtle" style={styles.title}>
        {title}
      </Text>
      <Text variant="caption" color="muted" style={styles.body}>
        {body}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    gap: 4,
  } as ViewStyle,
  title: {},
  body: {},
})
