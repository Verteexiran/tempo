import * as React from 'react'
import { StyleSheet, TouchableOpacity, View, ViewStyle } from 'react-native'
import { ChevronRight } from 'lucide-react-native'

import { Text } from './Text'
import { Icon } from './Icon'
import { interactionStyles } from './_interaction'

import { spacing, sizes } from '@/theme/tokens'
import { t } from '@/i18n'

interface RowProps {
  tile?: React.ReactNode
  name?: string
  desc?: string
  trailing?: React.ReactNode
  chevron?: boolean
  onPress?: () => void
  disabled?: boolean
  accessibilityLabel?: string
  testID?: string
  style?: ViewStyle
}

export function Row({
  tile,
  name,
  desc,
  trailing,
  chevron = true,
  onPress,
  disabled = false,
  accessibilityLabel,
  testID,
  style,
}: RowProps) {
  const handlePress = () => {
    if (!disabled && onPress) {
      onPress()
    }
  }

  return (
    <TouchableOpacity
      accessible
      accessibilityRole="button"
      accessibilityLabel={
        accessibilityLabel ?? [name, desc].filter(Boolean).join(t('common.separator'))
      }
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={handlePress}
      testID={testID}
      style={[styles.row, style, ...interactionStyles({ disabled })]}>
      {tile !== undefined && <View style={styles.tile}>{tile}</View>}
      <View style={styles.content}>
        {name && (
          <Text variant="rowName" color="white" style={styles.name}>
            {name}
          </Text>
        )}
        {desc && (
          <Text variant="caption" color="muted" style={styles.desc}>
            {desc}
          </Text>
        )}
      </View>
      {trailing !== undefined && <View style={styles.trailing}>{trailing}</View>}
      {chevron && <Icon icon={ChevronRight} size={sizes.iconSize} color="subtle" />}
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: spacing.rowMinHeight,
    paddingVertical: spacing.rowPaddingVertical,
    paddingHorizontal: spacing.rowPaddingHorizontal,
    gap: spacing.rowGap,
  },
  tile: { width: sizes.tile, height: sizes.tile },
  content: { flex: 1 },
  name: {},
  desc: {},
  trailing: {},
})
