# TEMPO Mobile

Expo development-client app (not Expo Go), React Native, TypeScript strict.

## Requirements

- Node.js v24.22.1
- npm (bundled with Node)

## Getting started (Windows, PowerShell)

Install dependencies:

```powershell
Set-Location E:\Tempo\mobile
npm install
```

Start Metro:

```powershell
npm start
```

Run on an Android emulator or device (dev client; requires the Android SDK):

```powershell
npm android
```

## Verification

Type check:

```powershell
npm run typecheck
```

Lint (zero warnings):

```powershell
npm run lint
```

Tests:

```powershell
npm test -- --ci
```

All checks (from the repository root, PowerShell 5.1):

```powershell
Set-Location E:\Tempo
.\scripts\mobile-verify.ps1
```

## Notes

- This is a dev-client app (`expo-dev-client`); it is not intended to run in Expo Go.
- Generated native code (`android/`, `ios/`) is produced by Continuous Native Generation and is gitignored; do not commit it.
- Node version used: v24.22.1.
- RTL is forced at startup with `I18nManager.allowRTL(true)` and `forceRTL(true)`. Android reloads once only when the forced RTL direction differs from the previous direction.

## Android Dev Client

### Start Metro

```powershell
Set-Location E:\Tempo\mobile
npm start
```

### Build Dev Client

```powershell
Set-Location E:\Tempo\mobile
npx expo run:android
```

This command builds and launches the Android dev client. Make sure an emulator is running or a USB device is connected with debugging enabled.

### Emulator Setup

- Create an AVD (Android Virtual Device) via Android Studio -> Device Manager
- Use a device with API level 33+ for best compatibility
- Ensure 'Virtualization' is enabled in your machine's BIOS
- Launch the emulator before running `npx expo run:android`

### Point to Local API

By default the app connects to the Expo backend. To point to your local FastAPI backend:

1. Set the `EXPO_PUBLIC_API_URL` environment variable:

```powershell
$env:EXPO_PUBLIC_API_URL='http://10.0.2.2:8000'
```

2. The IP `10.0.2.2` redirects to the host machine's localhost from within the Android emulator
3. Alternatively, configure via `.env` file in the mobile directory:

```
EXPO_PUBLIC_API_URL=http://10.0.2.2:8000
```

### MOCK_API Usage

When `MOCK_API=true` is set, the app uses mock data instead of real API calls:

```powershell
$env:MOCK_API='true'
```

This is useful for development and testing when the backend is not yet available.

## Verification

All checks (from the repository root, PowerShell 5.1):

```powershell
Set-Location E:\Tempo
.\scripts\mobile-verify.ps1
```
