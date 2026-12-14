module.exports = {
  preset: 'jest-expo',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^expo-secure-store$': '<rootDir>/src/__mocks__/expo-secure-store.js',
    '^expo-constants$': '<rootDir>/src/__mocks__/expo-constants.js',
    '^expo-updates$': '<rootDir>/src/__mocks__/expo-updates.js',
    '^expo-splash-screen$': '<rootDir>/src/__mocks__/expo-splash-screen.js',
    '^lucide-react-native$': '<rootDir>/src/__mocks__/lucide-react-native',
    '\\.(ttf)$': '<rootDir>/src/__mocks__/asset.js',
  },
  transformIgnorePatterns: [
    'node_modules/(?!(lucide-react-native|react-native-svg|@react-navigation|expo|@expo|react-native|@unform|@hookform|@react-native))',
  ],
}
