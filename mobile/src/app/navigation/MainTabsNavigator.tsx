import React from 'react'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'

import { fa } from '../../i18n/fa'

import { getScreenConfig } from './registry'

type TabParamList = {
  home: undefined
  health: undefined
  assistant: undefined
  family: undefined
  profile: undefined
}

const Tab = createBottomTabNavigator<TabParamList>()

export function MainTabsNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#BCEFD3',
        tabBarInactiveTintColor: '#A9C7B8',
      }}>
      <Tab.Screen
        name="home"
        component={getScreenConfig('H-00')!.component}
        options={{ title: fa.tabs.home }}
      />
      <Tab.Screen
        name="health"
        component={getScreenConfig('S-00')!.component}
        options={{ title: fa.tabs.health }}
      />
      <Tab.Screen
        name="assistant"
        component={getScreenConfig('AI-00')!.component}
        options={{ title: fa.tabs.assistant }}
      />
      <Tab.Screen
        name="family"
        component={getScreenConfig('F-00')!.component}
        options={{ title: fa.tabs.family }}
      />
      <Tab.Screen
        name="profile"
        component={getScreenConfig('P-00')!.component}
        options={{ title: fa.tabs.profile }}
      />
    </Tab.Navigator>
  )
}
