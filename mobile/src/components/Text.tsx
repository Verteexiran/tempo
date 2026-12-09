import * as React from 'react'
import { Text as RNText, TextStyle, StyleSheet } from 'react-native'

import { theme, typography, colors, TypographyVariant, ColorName } from '@/theme/tokens'

interface TextProps extends Omit<React.ComponentProps<typeof RNText>, 'style'> {
  variant?: TypographyVariant
  color?: ColorName
  style?: TextStyle
}

export function Text({ variant = 'body', color = 'white', style, children, ...rest }: TextProps) {
  const scale = typography[variant]
  const textColor = colors[color]
  const base: TextStyle = {
    fontFamily: theme.fontFamily[scale.fontWeight],
    fontSize: scale.fontSize,
    lineHeight: scale.lineHeight,
    color: textColor,
  }
  return (
    <RNText style={style ? StyleSheet.flatten([base, style]) : base} {...rest}>
      {children}
    </RNText>
  )
}
