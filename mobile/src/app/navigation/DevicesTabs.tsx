import React from 'react'
import { createNativeStackNavigator } from '@react-navigation/native-stack'

import { allScreenIds, type ScreenId } from './generated/screens'
import { getScreenConfig } from './registry'
type StackParamList = Partial<Record<ScreenId, undefined>>
const Stack = createNativeStackNavigator<StackParamList>()
export function DevicesTabs() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {allScreenIds
        .filter((id) => id.startsWith('DVC-'))
        .map((id) => {
          const entry = getScreenConfig(id)
          return entry ? <Stack.Screen key={id} name={id} component={entry.component} /> : null
        })}
    </Stack.Navigator>
  )
}
