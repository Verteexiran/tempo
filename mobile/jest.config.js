module.exports = {
  preset: 'jest-expo',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^react-native/setup-env$': '<rootDir>/node_modules/react-native/jest/setup.js',
    '^react-native/asset-registry$': '<rootDir>/node_modules/react-native/jest/setup.js',
  },
}
