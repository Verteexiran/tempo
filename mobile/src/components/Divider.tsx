import { View, StyleSheet } from 'react-native'

import { colors, borderWidths } from '@/theme/tokens'

export function Divider() {
  return <View style={styles.divider} />
}

const styles = StyleSheet.create({
  divider: { height: borderWidths.hairline, backgroundColor: colors.hairline, width: '100%' },
})
