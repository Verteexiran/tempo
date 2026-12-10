import * as React from 'react'
import { StyleSheet, View, ViewStyle } from 'react-native'

import { colors, borderWidths, spacing } from '@/theme/tokens'

interface MetricGridProps {
  children: React.ReactNode
  testID?: string
  style?: ViewStyle
}

/**
 * 2-column metric grid with hairline dividers between cells and rows.
 */
export function MetricGrid({ children, testID, style }: MetricGridProps) {
  const items = React.Children.toArray(children)
  const rows: React.ReactNode[][] = []
  for (let i = 0; i < items.length; i += 2) {
    rows.push(items.slice(i, i + 2) as React.ReactNode[])
  }

  return (
    <View testID={testID} style={[styles.container, style]}>
      {rows.map((row, rowIndex) => (
        <View key={`metric-grid-row-${rowIndex}`} style={styles.row}>
          {row.map((cell, cellIndex) => (
            <React.Fragment key={`metric-grid-cell-${rowIndex}-${cellIndex}`}>
              {cell}
              {cellIndex === 0 && row.length === 2 && <View style={styles.vDivider} />}
            </React.Fragment>
          ))}
        </View>
      ))}
      {rows.length > 1 && <View style={styles.hDivider} />}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {},
  row: {
    flexDirection: 'row',
    gap: spacing.rowGap,
  } as ViewStyle,
  vDivider: {
    width: borderWidths.hairline,
    backgroundColor: colors.hairline,
    alignSelf: 'stretch',
  } as ViewStyle,
  hDivider: {
    height: borderWidths.hairline,
    backgroundColor: colors.hairline,
    marginVertical: spacing.rowGap,
  } as ViewStyle,
})
