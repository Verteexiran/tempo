import * as React from 'react'
import { StyleSheet, TouchableOpacity, ViewStyle } from 'react-native'
import { type LucideProps } from 'lucide-react-native'

import { Icon } from './Icon'
import { interactionStyles } from './_interaction'

import { radii, sizes, colors, borderWidths } from '@/theme/tokens'

interface TileProps {
  icon: React.ComponentType<LucideProps>
  active?: boolean
  onPress?: () => void
  disabled?: boolean
  testID?: string
  accessibilityLabel?: string
  style?: ViewStyle
}

export function Tile({
  icon: IconComponent,
  active = false,
  onPress,
  disabled = false,
  testID,
  accessibilityLabel,
  style,
}: TileProps) {
  const handlePress = () => {
    if (!disabled && onPress) {
      onPress()
    }
  }

  return (
    <TouchableOpacity
      accessible
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? ''}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={handlePress}
      testID={testID}
      style={[
        styles.tile,
        active ? styles.active : {},
        style,
        ...interactionStyles({ disabled, selected: active }),
      ]}>
      <Icon icon={IconComponent} size={sizes.iconSize} color={active ? 'mint' : 'white'} />
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  tile: {
    width: sizes.tile,
    height: sizes.tile,
    borderRadius: radii.tile,
    backgroundColor: colors.elevated,
    borderWidth: borderWidths.hairline,
    borderColor: colors.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  active: {
    backgroundColor: colors.mintSoft,
    borderColor: colors.strong,
  },
})
