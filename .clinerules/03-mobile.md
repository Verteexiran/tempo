# Mobile rules (folder `mobile/`)

Stack: Expo (development builds, NOT Expo Go) + React Native + TypeScript strict, React Navigation (native-stack + bottom-tabs),
Zustand (client state), TanStack Query (server state), react-hook-form + zod (forms), i18next (Persian only),
date-fns-jalali (calendar), expo-secure-store, react-native-svg, Jest + @testing-library/react-native, ESLint + Prettier.
Android only for v1. UI language: Persian only. Direction: RTL always.

## Layout
```
mobile/
  app.config.ts  package.json  tsconfig.json  babel.config.js  jest.config.js  .eslintrc.cjs
  assets/fonts/Vazirmatn-*.ttf
  src/
    app/            # App.tsx, providers, navigation (registry, tabs, stacks, guards)
    theme/          # tokens.ts (ONLY place for colors/sizes/radii/fonts), useTheme
    components/     # shared UI kit (Button, TextField, Card, Row, ...) - no business logic
    features/<module>/   # auth, onboarding, home, health, assistant, family, devices, profile, sos
      screens/ components/ hooks/ api/ schemas/ store/ __tests__/
    services/       # api client, secure storage, native adapters (health, notifications, permissions)
    i18n/           # fa.ts (all strings), formatters (jalali dates, digits, units)
    domain/         # shared types: health models, status vocabulary, ids
    utils/
```

## Hard rules
- Each screen component is named after its Screen ID and registered in the registry: e.g. `A03MobileNumberScreen`,
  file `features/onboarding/screens/A03MobileNumberScreen.tsx`. Screen IDs and Action IDs come from `docs/registry/*.json`
  and are never renamed. Put the Screen ID in `testID` of the root view and the Action ID in `testID` of its control.
- Before building a screen, read `docs/spec/screens/<ID>.md` fully and implement every control, validation, state and route in it.
- No raw colors, font sizes, radii or spacing in components: only theme tokens. No inline styles beyond layout values from tokens.
- No user-visible string literals in components: all text from `i18n/fa.ts`.
- No `fetch`/axios calls outside `services/api`. Screens use feature hooks (TanStack Query) that call typed service functions.
- Never show success before the service/native layer confirms it. Use the shared status vocabulary:
  `idle | pending | processing | succeeded | failed | retryable | cancelled | partial`.
- Missing data is NOT zero. Stale data is NOT fresh. Show the empty/insufficient/stale state instead.
- Tokens and refresh secrets live only in expo-secure-store. Never in AsyncStorage, logs, or source.
- RTL: use logical properties (start/end), never left/right. Numbers+units inside RTL rows are laid out LTR.
- Dates: always format through `i18n/formatters` (Jalali by default, Persian digits for display;
  phone numbers, OTP, measurements and IDs keep Latin digits per the spec).
- Accessibility: every touchable has `accessibilityRole` + Persian `accessibilityLabel`; min touch target 44x44.
- TypeScript: `strict`, no `any`, no non-null `!` without justification. Components < 200 lines; extract hooks.
- Gated features (SORA, operational SOS, plans/prices, local AI model) are built as gated/placeholder UI exactly as the spec says.

## Verify commands (run from `mobile/`)
`npx tsc --noEmit ; npx eslint . --max-warnings 0 ; npx jest --ci`
