import * as SplashScreen from 'expo-splash-screen'

import '../App'

describe('splash module setup', () => {
  test('calls preventAutoHideAsync at app module load', () => {
    expect(SplashScreen.preventAutoHideAsync).toHaveBeenCalled()
  })
})
