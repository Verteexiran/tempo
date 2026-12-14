import { SafeAreaView, ScrollView, View, ViewStyle, StyleSheet } from 'react-native'

import { theme } from '@/theme/tokens'

interface ScreenProps {
  children: React.ReactNode
  scroll?: boolean
  contentContainerStyle?: ViewStyle
  testID?: string
}

export function Screen({ children, scroll = false, contentContainerStyle, testID }: ScreenProps) {
  const rootTestID = testID ?? 'screen'
  if (scroll) {
    return (
      <SafeAreaView testID={rootTestID} style={styles.safeArea}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[styles.padding, contentContainerStyle]}
          showsVerticalScrollIndicator={false}
          showsHorizontalScrollIndicator={false}>
          {children}
        </ScrollView>
      </SafeAreaView>
    )
  }
  return (
    <SafeAreaView testID={rootTestID} style={styles.safeArea}>
      <View style={[styles.page, styles.padding]} testID={`${rootTestID}-content`}>
        {children}
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: theme.colors.page },
  page: { flex: 1, backgroundColor: theme.colors.page },
  scrollView: { flex: 1, backgroundColor: theme.colors.page },
  padding: { padding: theme.spacing.screenPadding },
})
