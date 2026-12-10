import { usePreferencesStore, DEFAULT_PREFERENCES } from '@/domain/preferences'

beforeEach(() => {
  // The Zustand store is a singleton; reset before each test so tests stay
  // hermetic regardless of execution order.
  usePreferencesStore.getState().reset()
})

test('defaults are Jalali calendar and Asia/Tehran time zone', () => {
  const state = usePreferencesStore.getState()
  expect(state).toMatchObject(DEFAULT_PREFERENCES)
  expect(state.calendar).toBe('jalali')
  expect(state.timeZone).toBe('Asia/Tehran')
})

test('setCalendar updates the calendar', () => {
  const store = usePreferencesStore
  store.getState().setCalendar('gregorian')
  expect(store.getState().calendar).toBe('gregorian')
  store.getState().setCalendar('jalali')
  expect(store.getState().calendar).toBe('jalali')
})

test('setTimeZone updates the time zone', () => {
  const store = usePreferencesStore
  store.getState().setTimeZone('UTC')
  expect(store.getState().timeZone).toBe('UTC')
  store.getState().setTimeZone('Asia/Tehran')
  expect(store.getState().timeZone).toBe('Asia/Tehran')
})

test('reset restores defaults', () => {
  const store = usePreferencesStore
  store.getState().setCalendar('gregorian')
  store.getState().setTimeZone('UTC')
  store.getState().reset()
  expect(store.getState()).toMatchObject(DEFAULT_PREFERENCES)
})
