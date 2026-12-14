// Returns true only in development builds. Exported as a function so tests can
// mock it without relying on the React Native `__DEV__` global directly.
export function isDevMode(): boolean {
  return typeof __DEV__ !== 'undefined' && __DEV__ === true
}
