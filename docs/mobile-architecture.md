# TEMPO Mobile Architecture

## Layer Overview

The mobile application follows a layered architecture with clear separation of concerns:

```
screens → feature hooks → services → api client
```

### Screens

- Each screen is named after its Screen ID (e.g., `A03MobileNumberScreen`)
- Files located at `features/<module>/screens/<ScreenID>.tsx`
- Screen IDs come from `docs/registry/*.json` and are never renamed
- Root view uses Screen ID in `testID`
- Controls use Action ID in `testID`
- All text strings come from `i18n/fa.ts` (no user-visible literals)
- RTL direction using logical properties (start/end)
- Min touch target: 44x44
- Accessibility: `accessibilityRole` + Persian `accessibilityLabel`

### Feature Hooks

- TanStack Query hooks for server state management
- Zustand stores for client state
- `react-hook-form` + `zod` for form handling
- Hooks encapsulate business logic and data fetching
- Screens use feature hooks via custom React hooks
- Hooks return typed data and status vocabulary

### Services

- API client in `src/services/api/` for all outbound HTTP calls
- `httpx.AsyncClient`-style patterns with timeouts
- Secure storage via `expo-secure-store` for tokens/refresh secrets
- Native adapters for health data, notifications, permissions
- Protocols for providers (sms, push, storage, ai) behind interfaces
- No business logic in services - they are thin adapters

### API Client

- Typed service functions returned from the API client
- Calls go to the FastAPI backend (local or deployed)
- Error handling uses shared problem+json envelope
- Automatic retries for transient failures
- Request/response interception for logging and redaction
- Configuration via `EXPO_PUBLIC_API_URL` env variable

## Navigation Registry

- Navigation registry defined in `app/navigation/` 
- Screen components registered by Screen ID
- Action IDs mapped to controls within screens
- Registry validated during `npm run gen:registry`
- New screens added by: adding Screen ID to registry + creating screen component

## Theme

- All visual tokens in `src/theme/tokens.ts` (ONLY place for colors/sizes/radii/fonts)
- `useTheme` hook provides theme values to components
- No raw colors, font sizes, radii, or spacing in components
- Tokens include: colors (Persian palette), font sizes, line heights, border radii, spacing (8pt grid)
- Vazirmatn font integrated via `vazirmatn` package
- Dark/light mode support via `prefers-color-scheme`

## i18n (Persian only)

- `i18n/fa.ts` contains all Persian strings (no English literals in components)
- `i18n/formatters` for:
  - Jalali date formatting (via `date-fns-jalali`)
  - Persian digits for display
  - Phone number formatting (Latin digits preserved)
  - Measurement unit formatting
- `react-i18next` for localization routing
- Direction: always RTL
- Numbers + units inside RTL rows laid out LTR

## State Vocabulary

Shared status state across the app:

| State | Meaning |
|-------|---------|
| `idle` | No operation in progress |
| `pending` | Operation started, awaiting result |
| `processing` | Operation in progress |
| `succeeded` | Operation completed successfully |
| `failed` | Operation failed |
| `retryable` | Operation can be retried |
| `cancelled` | Operation was cancelled |
| `partial` | Operation completed with partial data |

## Error/Async Vocabulary

- Errors use shared problem+json envelope from `core/errors.py` (backend) or `i18n/errors.ts` (mobile)
- Never leak stack traces or account existence
- All error messages from `i18n/fa.ts`
- Async operations follow the status vocabulary above
- Loading states shown during `pending`/`processing`
- Failed states shown with retry option for `retryable`
- Success confirmed only after authoritative service confirms

## Adding a New Screen: Step-by-Step Checklist

Every new screen follows this exact process (used by every later prompt):

1. **Get Screen ID** from `docs/registry/*.json` (never rename or renumber)
2. **Check for existing screen** - verify Screen ID isn't already in use
3. **Create screen component** at `features/<module>/screens/A<NN>MobileNumberScreen.tsx`:
   - Name matches Screen ID (e.g., `A03MobileNumberScreen`)
   - Root view has `testID={ScreenID}`
   - Controls have `testID={ActionID}` where Action IDs from registry
   - All text from `import { fa } from '../i18n'` 
   - RTL layout using logical properties (start/end)
   - Min touch target 44x44
   - `accessibilityRole` + Persian `accessibilityLabel`
4. **Register in navigation registry** at `app/navigation/<module>.ts`:
   - Add screen route with Screen ID
   - Map to the new component
5. **Add Action IDs** if interactions need test IDs
6. **Write tests** in `features/<module>/screens/__tests__/`:
   - Test IDs match `testID` values
   - Validate form validation if applicable
   - Test empty/insufficient/stale states
7. **Update registry generation** if needed:
   - Run `npm run gen:registry`
   - Verify with `git diff --exit-code`
8. **Run full verification**:
   - `npx tsc --noEmit`
   - `npx eslint . --max-warnings 0`
   - `npx jest --ci`

## State Separation (Critical Concepts)

Four separate concepts, never merged:

1. **Account/consent record** - in-app permission status
2. **In-app permission** - user toggle within the app
3. **Native OS permission** - Android/iOS permission state
4. **AI data permission/family sharing** - AI and family sharing access

Device pairing != permission granted != data synced != data fresh != data quality-valid. Five separate states.

Notification states stay separate: seen, acknowledged, resolved, delivered.

Never claim success (saved, sent, delivered, connected) before the authoritative service/native layer confirms it.

## Missing Data & Stale Data

- Missing data is NOT zero - show empty/insufficient state
- Stale data is NOT fresh - show stale state indicator
- Demo/simulated data must never look real
- No demo values in production code