import * as React from 'react'
import { StyleSheet, TouchableOpacity, View, ViewStyle } from 'react-native'

import { Text } from './Text'

import { spacing } from '@/theme/tokens'

interface SectionHeaderProps {
  title: string
  action?: string
  onAction?: () => void
  testID?: string
  style?: ViewStyle
}

export function SectionHeader({ title, action, onAction, testID, style }: SectionHeaderProps) {
  return (
    <View testID={testID} style={[styles.row, style]}>
      <Text variant="h2" color="white" style={styles.title}>
        {title}
      </Text>
      {action && onAction && (
        <TouchableOpacity
          accessible
          accessibilityRole="button"
          accessibilityLabel={action}
          onPress={onAction}
          style={styles.action}>
          <Text variant="caption" color="mint">
            {action}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sectionGap,
  },
  title: { flex: 1 },
  action: {},
})
