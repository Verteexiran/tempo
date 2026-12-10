// TEMPO i18n setup. Only Persian (`fa`) is configured; language, calendar and
// time zone remain independent user preferences (see P-07 / domain/preferences).
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import { fa, Strings } from './fa'

// Leaf-path type: the dotted path to any leaf string in `Strings`.
// e.g. 'common.appName' | 'status.pending' | 'tabs.home'.
type LeafPaths<T, Prefix extends string = ''> = T extends string | number | boolean
  ? Prefix
  : {
      [K in keyof T & string]: LeafPaths<T[K], Prefix extends '' ? K : `${Prefix}.${K}`>
    }[keyof T & string]

i18n.use(initReactI18next).init({
  resources: {
    fa: { translation: fa },
  },
  lng: 'fa',
  fallbackLng: 'fa',
  supportedLngs: ['fa'],
  nonExplicitSupportedLngs: true,
  interpolation: { escapeValue: false },
  // Never fall back to the key itself when a translation is missing: surface
  // missing translations instead of leaking untranslated English keys.
  returnEmptyString: false,
  returnNull: false,
  returnObjects: false,
})

/** Typed translation helper. Passing an unknown key is a compile error. */
export function t<K extends LeafPaths<Strings>>(key: K, options?: unknown): string {
  // i18next's `t` is heavily overloaded; cast through `unknown` so the public
  // `t` keeps a leaf-path-typed key while delegating options at runtime.
  return i18n.t(key as string, options as Record<string, unknown>) as string
}

export { i18n }
export type { Strings }
