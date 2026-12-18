import { createContext } from 'react'

export type Theme = 'light' | 'dark'
export type Pref = Theme | 'system'

export interface ThemeCtx {
  theme: Theme
  pref: Pref
  setPref: (p: Pref) => void
  toggle: () => void
}

export const ThemeContext = createContext<ThemeCtx | null>(null)