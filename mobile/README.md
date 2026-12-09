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
