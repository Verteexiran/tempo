import React from 'react'
import { createNativeStackNavigator } from '@react-navigation/native-stack'

import { allScreenIds, type ScreenId } from './generated/screens'
import { getScreenConfig } from './registry'
import { AuthStack } from './AuthStack'
import { MainTabsNavigator } from './MainTabsNavigator'

export type RootStackParamList = Partial<Record<ScreenId | 'MainTabs', undefined>>

const Stack = createNativeStackNavigator<RootStackParamList>()

export function RootStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="A-00" component={AuthStack} />
      <Stack.Screen name="MainTabs" component={MainTabsNavigator} />
      {allScreenIds
        .filter((id) => !id.startsWith('A-'))
        .map((id) => {
          const entry = getScreenConfig(id)
          if (!entry) return null
          return <Stack.Screen key={id} name={id} component={entry.component} />
        })}
    </Stack.Navigator>
  )
}
