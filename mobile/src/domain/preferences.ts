// TEMPO user preferences: calendar system and time zone.
// Stored in-memory now; persistence arrives with the secure/local storage task.
// Calendar, time zone and language are independent preferences (see P-07).
import { create } from 'zustand'

export type CalendarSystem = 'jalali' | 'gregorian'

export interface Preferences {
  calendar: CalendarSystem
  timeZone: string
}

export const DEFAULT_PREFERENCES: Preferences = {
  calendar: 'jalali',
  timeZone: 'Asia/Tehran',
}

interface PreferencesState extends Preferences {
  setCalendar: (calendar: CalendarSystem) => void
  setTimeZone: (timeZone: string) => void
  reset: () => void
}

export const usePreferencesStore = create<PreferencesState>((set) => ({
  ...DEFAULT_PREFERENCES,
  setCalendar: (calendar) => set({ calendar }),
  setTimeZone: (timeZone) => set({ timeZone }),
  reset: () => set({ ...DEFAULT_PREFERENCES }),
}))
