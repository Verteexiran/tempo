Work in this order: syntax errors first, then typecheck, lint, tests.

# TEMPO Mobile Troubleshooting

## Syntax errors in `fa.ts` or a hook

**Symptom:** `m.ps1` reports a TypeScript syntax error, such as `TS1005`, or ESLint reports a parsing error.

**Cause:** A missing comma or brace in the `fa` object, or a malformed translation-key map in a hook.

**Fix:**
1. Read the whole object or hook around the reported line.
2. Check that each object entry is separated and braces close in the right order.
3. Keep dotted translation keys as string values, not bare object keys.

**Single-file check:** `Set-Location E:\Tempo\mobile; npx eslint src/i18n/fa.ts --max-warnings 0`

For the A-10 hook: `Set-Location E:\Tempo\mobile; npx eslint src/features/onboarding/hooks/useA10Readiness.ts --max-warnings 0`

## `t()` receives a plain string

**Symptom:** `typecheck` reports `Argument of type 'string' is not assignable to parameter of type ...`.

**Cause:** A translation key was widened to `string`; `t()` accepts only keys present in `fa`.

**Fix:**
1. Define the allowed keys as a literal union or keep a key map `as const`.
2. Type the value passed to `t()` with that key type.
3. Do not use `Record<string, string>` for translation keys.

**Check:** `Set-Location E:\Tempo\mobile; npm run typecheck`

## Test mocks do not match the service

**Symptom:** Jest reports `Cannot find module '/api/v1/onboarding/complete'`; typecheck can also report a matcher used on `Promise<Matchers...>`.

**Cause:** The observed A-11 test mocked an HTTP URL as a Jest module and chained an assertion on the promise returned by `waitFor`.

**Fix:**
1. Mock the imported service module, not its URL.
2. Mock the service function with a response matching its generated return type.
3. Use `findByTestId` for elements that appear after async work.

**Single-file check:** `Set-Location E:\Tempo\mobile; npx jest src/features/onboarding/__tests__/A11OnboardingCompleteScreen.test.tsx --runInBand`

## Invalid element or placeholder screen

**Symptom:** Jest reports `Element type is invalid`, or a registry test renders placeholder content instead of the screen.

**Cause:** A screen may be missing from the real-screen registry; the registry falls back to `createPlaceholderScreen`. The registry tests also need mocks for the Lucide icons they render.

**Fix:**
1. Confirm the screen has the named export used by its import.
2. Add the screen to the `realScreens` registry entry for its screen ID.
3. Mock the icons used by the test and provide required context providers.

**Single-file check:** `Set-Location E:\Tempo\mobile; npx jest src/app/navigation/__tests__/registry.test.tsx --runInBand`

## `guards.test.ts` reports source violations

**Symptom:** `m.ps1` reports `Persian source literal` or `raw color` under `src/__tests__/guards.test.ts`.

**Cause:** Persian UI text was written directly in a source file, or a color was written as a raw value instead of a theme token.

**Fix:**
1. Put Persian UI text in `src/i18n/fa.ts` and render it with `t()`.
2. Replace raw color values with the existing theme tokens.
3. Fix the source file; do not edit or weaken the guard test.

**Single-file check:** `Set-Location E:\Tempo\mobile; npx jest src/__tests__/guards.test.ts --runInBand`
