import React from 'react'
import { createNativeStackNavigator } from '@react-navigation/native-stack'

import { allScreenIds, type ScreenId } from './generated/screens'
import { getScreenConfig } from './registry'

export type AuthStackParamList = Partial<Record<ScreenId, undefined>>

const Stack = createNativeStackNavigator<AuthStackParamList>()

export function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {allScreenIds
        .filter((id) => id.startsWith('A-'))
        .map((id) => {
          const entry = getScreenConfig(id)
          if (!entry) return null
          return <Stack.Screen key={id} name={id} component={entry.component} />
        })}
    </Stack.Navigator>
  )
}
