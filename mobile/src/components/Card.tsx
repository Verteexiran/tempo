import * as React from 'react'
import { StyleSheet, View, ViewStyle } from 'react-native'

import { spacing, radii, colors, borderWidths } from '@/theme/tokens'

interface CardProps {
  children: React.ReactNode
  padding?: number
  testID?: string
  style?: ViewStyle
}

export function Card({ children, padding = spacing.screenPadding, testID, style }: CardProps) {
  return (
    <View testID={testID} style={[styles.card, { padding }, style]}>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    borderWidth: borderWidths.hairline,
    borderColor: colors.hairline,
  },
})
