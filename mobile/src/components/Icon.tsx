import * as React from 'react'
import { type LucideProps } from 'lucide-react-native'

import { colors, sizes, ColorName } from '@/theme/tokens'

interface IconProps {
  icon: React.ComponentType<LucideProps>
  size?: number
  color?: ColorName
}

export function Icon({
  icon: IconComponent,
  size = sizes.iconSize,
  color = 'white',
  ...rest
}: IconProps) {
  return (
    <IconComponent
      size={size}
      color={colors[color]}
      strokeWidth={sizes.iconStroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...rest}
    />
  )
}
