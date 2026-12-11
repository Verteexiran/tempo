export const ANDROID_PACKAGE_ID = 'app.tempo.mobile'

export default {
  name: 'تمپو',
  slug: 'tempo-mobile',
  version: '1.0.0',
  orientation: 'portrait',
  userInterfaceStyle: 'dark',
  android: {
    package: ANDROID_PACKAGE_ID,
    supportsRtl: true,
  },
  plugins: [['expo-dev-client', {}]],
  extra: {
    EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:8000',
  },
}
