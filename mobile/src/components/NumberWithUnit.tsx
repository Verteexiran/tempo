import { View, StyleSheet } from 'react-native'

import { Text } from './Text'

interface NumberWithUnitProps {
  value: string | number
  unit: string
}

export function NumberWithUnit({ value, unit }: NumberWithUnitProps) {
  return (
    <View style={styles.container} testID="number-with-unit">
      <Text variant="caption" testID="number-with-unit-value">
        {value}
      </Text>
      <Text variant="caption" color="muted" testID="number-with-unit-unit">
        {unit}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', direction: 'ltr', alignItems: 'baseline' },
})
