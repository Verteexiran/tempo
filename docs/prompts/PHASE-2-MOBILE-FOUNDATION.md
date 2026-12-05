# Phase 2 - Mobile foundation (9 prompts)

Run after Phase 1. Each in a NEW Cline task, in order.

---
## P2-01 Expo project, TypeScript strict, lint/test tooling
```text
Follow .clinerules (read 03-mobile.md and 04-tempo-domain.md). Task P2-01.

READ: docs/design/design-language.md.
Create the Expo app inside mobile/ (remove mobile/.gitkeep). Use the current stable Expo SDK with the blank TypeScript template, then convert it:
1. package name "tempo-mobile"; app name "تمپو"; Android package id `app.tempo.mobile` (single constant in app.config.ts, easy to change); orientation portrait; userInterfaceStyle dark; `android.supportsRtl` true.
2. Install dev client (`expo-dev-client`) - the app is NOT run in Expo Go. Do not commit generated android/ (Continuous Native Generation; already in .gitignore).
3. TypeScript strict + `noUncheckedIndexedAccess`, path alias `@/*` -> `src/*` (tsconfig + babel/metro).
4. ESLint (typescript-eslint, react, react-hooks, react-native, import order) + Prettier; `--max-warnings 0`.
5. Jest (jest-expo) + @testing-library/react-native + one smoke test rendering App.
6. Create the folder skeleton from 03-mobile.md with `index.ts` barrels only where useful (no empty placeholder code files).
7. package.json scripts: start, android, lint, typecheck, test, verify (typecheck + lint + test).
8. scripts/mobile-verify.ps1 (repo root, PS 5.1): cd mobile; run `npm run typecheck`, `npm run lint`, `npm test -- --ci`; stop and exit non-zero on first failure. Also run `npx expo-doctor` and print its result but do NOT fail on warnings.
9. mobile/README.md with commands (Windows) and the Node version used.
Allowed dependencies: those required above only. Report the exact Expo SDK and Node version in the final report.
ACCEPTANCE: mobile-verify passes. If expo-doctor reports an incompatibility with the installed Node version, document it in docs/OPEN_QUESTIONS.md and stop.
```
First-time install + verify and push (Cline creates the project; this installs/validates):
```powershell
Set-Location E:\Tempo\mobile; npm install; Set-Location E:\Tempo; .\scripts\mobile-verify.ps1; if ($LASTEXITCODE -eq 0) { git add -A; git commit -m "feat(mobile): expo typescript project with lint and test tooling"; git push } else { "CHECKS FAILED - NOT PUSHED. Send me the output." }
```

---
## P2-02 Vazirmatn font, RTL, theme tokens, Text and layout primitives
```text
Follow .clinerules (read 03-mobile.md and 04-tempo-domain.md). Task P2-02.

READ: docs/design/design-language.md (complete). Use docs/design/reference-design.html only to double-check the tokens.
Allowed dependencies: expo-font, expo-localization, vazirmatn (npm package, to copy the TTF files), react-native-safe-area-context, expo-splash-screen.
1. Copy Vazirmatn Regular(400), Medium(500), Bold(700) TTF into mobile/assets/fonts/ (committed). Load via expo-font in the app root; keep the splash visible until fonts are ready; handle load failure with a visible error screen.
2. RTL: force RTL at startup (I18nManager.allowRTL + forceRTL) and make the app work correctly after the one-time reload Android requires (detect and call Updates reload only when the direction actually changed). Document in mobile/README.md.
3. src/theme/tokens.ts: the ONLY place for colors, typography scale, spacing, radii, sizes, border widths (values from design-language.md), plus `useTheme()`.
4. src/components/Text.tsx (variants: h1, hero, title, h2, rowName, body, caption, note, navLabel; color tokens; fontFamily by weight), Screen container (safe-area, background page, padding 20, optional scroll without scrollbar), Divider, Spacer, Icon wrapper (use `lucide-react-native` + react-native-svg as the single outline icon set, stroke 1.75).
5. `NumberWithUnit` component: number then unit laid out LTR inside RTL rows, muted unit, per design language.
6. Tests: tokens are the only source (lint rule or test that scans src/components for hex colors and fails), Text renders each variant with the right font family, NumberWithUnit order.
Additional dependency allowed: lucide-react-native, react-native-svg.
ACCEPTANCE: mobile-verify passes.
```
Verify and push:
```powershell
Set-Location E:\Tempo; .\scripts\mobile-verify.ps1; if ($LASTEXITCODE -eq 0) { git add -A; git commit -m "feat(mobile): vazirmatn, rtl, theme tokens and layout primitives"; git push } else { "CHECKS FAILED - NOT PUSHED. Send me the output." }
```

---
## P2-03 i18n (Persian), Jalali dates, digits, units, timezone
```text
Follow .clinerules (read 03-mobile.md and 04-tempo-domain.md). Task P2-03.

READ: docs/spec/screens/A-02.md, docs/spec/screens/P-07.md, docs/spec/00-global.md.
Allowed dependencies: i18next, react-i18next, date-fns, date-fns-jalali, expo-localization.
1. src/i18n/fa.ts: typed string catalog (nested keys) - start with common strings only (actions, status words, errors, tab labels: خانه، سلامت، دستیار، خانواده، پروفایل). `t()` helper typed on keys (compile error on unknown key). Configure i18next with only `fa`.
2. src/i18n/digits.ts: `toPersianDigits`, `toLatinDigits`, `normalizeNumericInput` (accepts Persian/Arabic-Indic digits and Persian decimal/thousand separators).
3. src/i18n/formatters.ts: `formatDate(date, {calendar:'jalali'|'gregorian', timeZone})`, `formatTime`, `formatDateTime`, `formatRelative` (Persian words), `formatNumber`, `formatMeasurement(value, unit)` (Latin digits kept for measurements/phone/OTP, Persian digits for general display as documented in docs/spec/screens/P-07.md; if the spec is silent, default per README of this task and record in docs/OPEN_QUESTIONS.md).
   Jalali is the default calendar; timezone default Asia/Tehran; both are user preferences independent of language.
4. src/domain/preferences.ts + Zustand store `usePreferencesStore` (calendar, timeZone) - in-memory now; persistence arrives with the secure/local storage task.
5. Tests: Jalali conversion for known dates incl. Nowruz and leap years, year boundaries around midnight in Asia/Tehran, digit conversion roundtrips, mixed-digit input normalization, unknown translation key fails type-check (use a ts-expect-error test), measurement formatting keeps Latin digits.
ACCEPTANCE: mobile-verify passes.
```
Verify and push:
```powershell
Set-Location E:\Tempo; .\scripts\mobile-verify.ps1; if ($LASTEXITCODE -eq 0) { git add -A; git commit -m "feat(mobile): persian i18n, jalali dates and formatters"; git push } else { "CHECKS FAILED - NOT PUSHED. Send me the output." }
```

---
## P2-04 UI kit part 1: buttons, fields, cards, rows, status
```text
Follow .clinerules (read 03-mobile.md and 04-tempo-domain.md). Task P2-04.

READ: docs/design/design-language.md, docs/spec/00-global.md (section 2: shared state vocabulary), docs/spec/screens/A-03.md and A-04.md (to see which controls are needed).
CREATE in src/components/ (each with typed props, Persian a11y labels, testID passthrough, tests in __tests__):
1. Button (variants primary(mint fill)/secondary/destructive/link; states disabled, loading, pending) - min height 48.
2. TextField (label, hint, inline error, read-only, disabled, start/end adornment, keyboard types incl. phone, numeric with Persian-digit normalization, secure option), `PhoneField` preset (LTR digits inside RTL).
3. OtpInput: 6 cells, auto-advance, backspace goes back, paste of 6 digits fills all, announces errors via accessibilityLiveRegion, Persian/Arabic digits normalized to Latin.
4. Checkbox, Toggle (Switch), RadioRow, SelectRow.
5. Card/Group (surface, hairline border, radius 16), Row (tile + name + desc + trailing + chevron, pressable), Tile, SectionHeader (title + mint action link), StatusPill (variants good/warn/neutral with dot), Badge.
6. Every interactive state (pressed, focused, disabled, loading, error, selected, read-only) implemented once and covered by tests.
ACCEPTANCE: mobile-verify passes; no raw hex/size literals outside theme.
```
Verify and push:
```powershell
Set-Location E:\Tempo; .\scripts\mobile-verify.ps1; if ($LASTEXITCODE -eq 0) { git add -A; git commit -m "feat(mobile): ui kit part 1"; git push } else { "CHECKS FAILED - NOT PUSHED. Send me the output." }
```

---
## P2-05 UI kit part 2: overlays, feedback, charts, metrics
```text
Follow .clinerules (read 03-mobile.md and 04-tempo-domain.md). Task P2-05.

READ: docs/design/design-language.md, docs/spec/00-global.md (shared state vocabulary), docs/spec/screens/H-00.md and S-04.md.
CREATE in src/components/:
1. BottomSheet and ConfirmDialog (focus trap, back-button close on Android, destructive variant).
2. Toast/StatusBanner system (`useToast`) for success/info/warning/error that is only triggered from confirmed outcomes.
3. Skeleton, EmptyState (icon, title, body, optional action), ErrorPanel (message, retry), InsufficientDataNotice (explains why a value is not available), StaleDataBadge (shows source + age).
4. Sparkline (48x20, react-native-svg, mint stroke 1.5) and ChartContainer (trend chart with SVG line/area, empty/insufficient/stale states, accessible text summary). Charts NEVER draw missing points as zero: gaps are rendered as gaps.
5. MetricCell and MetricRow (icon tile + name + NumberWithUnit + optional Sparkline + status color good/warn/danger/neutral) and MetricGrid (2 columns). A metric with no value renders "—" plus reason text, never 0.
6. `AsyncStatus` visual mapping util (pending/processing/succeeded/failed/retryable/cancelled/partial -> label key + tone).
7. Tests for each component's important states, and a test that MetricCell(null) never renders "0".
ACCEPTANCE: mobile-verify passes.
```
Verify and push:
```powershell
Set-Location E:\Tempo; .\scripts\mobile-verify.ps1; if ($LASTEXITCODE -eq 0) { git add -A; git commit -m "feat(mobile): ui kit part 2 overlays feedback and charts"; git push } else { "CHECKS FAILED - NOT PUSHED. Send me the output." }
```

---
## P2-06 Screen registry (80 IDs), navigation, tabs, guards
```text
Follow .clinerules (read 03-mobile.md and 04-tempo-domain.md). Task P2-06.

READ: docs/spec/00-global.md (section 2: global shell and main navigation mapping; section 3: complete screen map), docs/registry/screens.json, docs/registry/actions.json.
Allowed dependencies: @react-navigation/native, @react-navigation/native-stack, @react-navigation/bottom-tabs, react-native-screens.
1. scripts/gen-registry.mjs in mobile/: reads ../docs/registry/screens.json and actions.json and generates src/app/navigation/generated/screens.ts and actions.ts (typed const objects + union types for ScreenId and ActionId). Add npm script `gen:registry`. Generated files are committed; a test fails if they are out of date.
2. src/app/navigation/registry.ts: maps each ScreenId -> { component, module, tab, presentation, requiresAuth, requiresOnboardingComplete }. Create a generic `PlaceholderScreen` (shows Screen ID + Persian name + testID = Screen ID; marked DEV-only and excluded from production builds via __DEV__ guard that renders a "not implemented" error screen in release) and register all 80 screens with it. Later prompts replace placeholders one by one.
3. Navigators: RootStack (auth flow A-*, main tabs, modal/stack screens for H/S/AI/F/DVC/P/SOS) and MainTabs with exactly five tabs mapped to H-00, S-00, AI-00, F-00, P-00 (tab labels from fa.ts). Nested screens keep the owning module's tab active (use the module mapping from the spec). Floating bottom navigation styled per design-language.md.
4. Typed helpers: `navigate(screenId, params?)`, `goBack()`, deep-link config for the screens the spec marks as deep-linkable (notifications -> H-05 etc.; read the spec), unknown route -> safe fallback screen.
5. Guards: unauthenticated -> A-00/A-01 flow; authenticated but onboarding incomplete -> resume at the correct A-* step (state from the server later; use a stub store now); SOS and S-03 are marked gated.
6. App.tsx wires providers (safe area, theme, i18n, navigation container).
7. Tests: all 80 IDs resolve, every tab maps to the right root screen, back does not loop, unknown route fallback, guards, generated files up to date.
ACCEPTANCE: mobile-verify passes; running the app in a dev build lets the owner open every placeholder (owner verifies later).
```
Verify and push:
```powershell
Set-Location E:\Tempo; .\scripts\mobile-verify.ps1; if ($LASTEXITCODE -eq 0) { git add -A; git commit -m "feat(mobile): screen registry and navigation shell"; git push } else { "CHECKS FAILED - NOT PUSHED. Send me the output." }
```

---
## P2-07 API client, secure session storage, query provider
```text
Follow .clinerules (read 03-mobile.md and 04-tempo-domain.md). Task P2-07.

READ: docs/api/README.md and docs/api/openapi.json (from Phase 1), docs/spec/00-global.md.
Allowed dependencies: expo-secure-store, expo-constants, @tanstack/react-query, zustand, zod, openapi-typescript (dev), expo-crypto (for idempotency keys).
1. `gen:api` script: openapi-typescript docs/api/openapi.json -> src/services/api/generated/schema.d.ts (committed; a test fails if stale).
2. src/services/api/client.ts: typed fetch wrapper (no axios): base URL from app.config extra (EXPO_PUBLIC_API_URL; default http://10.0.2.2:8000 for the Android emulator), 15s timeout, JSON, `X-Request-ID`, optional `Idempotency-Key`, normalizes problem+json into `ApiError {code,status,detail,fieldErrors,retryAfterSeconds,requestId}`, network failure -> `NetworkError` (retryable).
3. src/services/secureStorage.ts: wrapper over expo-secure-store for tokens only (typed keys, never logs values). src/features/auth/store/sessionStore.ts (Zustand): status (unknown|signedOut|signedIn), in-memory access token, refresh token in secure storage, `signOut` clears everything including query cache.
4. Auth-aware client: attaches access token; on 401 performs a SINGLE-FLIGHT refresh (concurrent requests wait for one refresh), retries once, else signs out; refresh reuse/failed -> signOut.
5. QueryClientProvider with sane defaults (no retry on 4xx, retry network errors with backoff, no persistence of health data to disk yet), `useApiMutation` helper mapping AsyncStatus.
6. Service modules (functions only, typed from the schema, no UI): auth, consents, profile, onboarding, measurements, health. Each function is a thin wrapper.
7. A `MOCK_API` flag: when on, a mock adapter implements the SAME service interfaces with clearly labeled fixtures; the app shows a persistent dev-only banner when mocks are active and the flag is forced OFF in release builds (test it).
8. Tests: problem+json mapping, single-flight refresh with concurrent calls, 401 loop protection, sign-out clears cache and storage, mock flag impossible in release.
ACCEPTANCE: mobile-verify passes.
```
Verify and push:
```powershell
Set-Location E:\Tempo; .\scripts\mobile-verify.ps1; if ($LASTEXITCODE -eq 0) { git add -A; git commit -m "feat(mobile): typed api client, secure session and query provider"; git push } else { "CHECKS FAILED - NOT PUSHED. Send me the output." }
```

---
## P2-08 Forms, validation and async action patterns
```text
Follow .clinerules (read 03-mobile.md and 04-tempo-domain.md). Task P2-08.

READ: docs/spec/00-global.md (shared state vocabulary), docs/spec/screens/A-06.md and A-07.md (to model realistic forms).
Allowed dependencies: react-hook-form, @hookform/resolvers.
1. src/utils/useAsyncAction.ts: runs an async function and exposes status (idle|pending|processing|succeeded|failed|retryable|cancelled|partial), error (ApiError|NetworkError), `run`, `retry`, `cancel`; success is set ONLY from the resolved authoritative result.
2. src/components/form/: FormTextField, FormCheckbox, FormSelect bound to react-hook-form + zod; maps server `fieldErrors` onto fields; focuses the first error; submit button shows pending and prevents double submit.
3. src/i18n/errors.ts: maps ApiError.code (and zod issue codes) to Persian user messages; unknown codes -> a safe generic message (never raw server text).
4. src/utils/validators.ts: zod schemas for Iranian mobile (normalize then validate, mirrors the backend), 6-digit OTP, display name, height/weight (input-sanity bounds from a config constant, not clinical).
5. Tests: no success before resolution, double-submit prevention, server field error mapping, retry after retryable failure, validators with Persian digits.
ACCEPTANCE: mobile-verify passes.
```
Verify and push:
```powershell
Set-Location E:\Tempo; .\scripts\mobile-verify.ps1; if ($LASTEXITCODE -eq 0) { git add -A; git commit -m "feat(mobile): form and async action patterns"; git push } else { "CHECKS FAILED - NOT PUSHED. Send me the output." }
```

---
## P2-09 Mobile CI, Android debug build check, Phase 2 docs
```text
Follow .clinerules (read 03-mobile.md and 04-tempo-domain.md). Task P2-09.

CREATE/CHANGE:
1. .github/workflows/mobile-ci.yml: on push/PR touching mobile/** ; Node LTS matching the version in mobile/README.md; npm ci; typecheck; lint; jest; `npx expo-doctor`; verify generated registry/api files are up to date (`npm run gen:registry && git diff --exit-code`).
2. docs/ROADMAP.md: tick Phase 2. mobile/README.md: complete run instructions (start Metro, build a dev client with `npx expo run:android`, emulator setup, how to point to the local API, MOCK_API usage).
3. docs/mobile-architecture.md: one page describing layers (screens -> feature hooks -> services -> api client), navigation registry, theme, i18n, state, error/async vocabulary, and how to add a new screen from a Screen ID (step-by-step checklist used by every later prompt).
ACCEPTANCE: workflow YAML valid; docs accurate to the code.
```
Verify, build the Android dev client once (needs Android SDK + emulator or USB device with debugging on), and push:
```powershell
Set-Location E:\Tempo; .\scripts\mobile-verify.ps1; if ($LASTEXITCODE -eq 0) { Set-Location E:\Tempo\mobile; npx expo prebuild --platform android --no-install; Set-Location E:\Tempo\mobile\android; .\gradlew.bat assembleDebug; if ($LASTEXITCODE -eq 0) { Set-Location E:\Tempo; git add -A; git commit -m "ci(mobile): workflow and architecture docs"; git push } else { "ANDROID BUILD FAILED - NOT PUSHED. Send me the output." } } else { "CHECKS FAILED - NOT PUSHED." }
```
