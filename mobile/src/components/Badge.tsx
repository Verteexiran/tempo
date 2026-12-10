import * as React from 'react'
import { StyleSheet, View, ViewStyle } from 'react-native'

import { Text } from './Text'

import { sizes, radii, colors } from '@/theme/tokens'

interface BadgeProps {
  children: React.ReactNode
  testID?: string
  style?: ViewStyle
}

export function Badge({ children, testID, style }: BadgeProps) {
  return (
    <View testID={testID} style={[styles.badge, style]}>
      <Text variant="caption" color="mint">
        {children}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    height: sizes.badgeHeight,
    borderRadius: radii.pill,
    backgroundColor: colors.mintSoft,
    paddingVertical: sizes.badgePaddingVertical,
    paddingHorizontal: sizes.badgePaddingHorizontal,
  },
})
