import { render } from '@testing-library/react-native'

jest.mock('expo-splash-screen', () => ({
  preventAutoHideAsync: async () => {},
  hideAsync: async () => {},
}))
jest.mock('expo-font', () => ({
  useFonts: () => [true, false],
  preload: () => {},
}))

import App from './App'

test('renders App root with testID', async () => {
  const { getByTestId } = await render(<App />)
  expect(getByTestId('root')).toBeDefined()
})
