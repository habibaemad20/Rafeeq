import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { ThemeContext } from './context'
import type { Pref, Theme } from './context'

const query = '(prefers-color-scheme: dark)'

export function ThemeProvider({ children }: { children: ReactNode }) {
   const [pref, setPref] = useState<Pref>(() => {
    try {
      const v = localStorage.getItem('theme')
      return v === 'light' || v === 'dark' || v === 'system' ? v : 'light'
    } catch {
      return 'light'
    }
  })
  const [systemDark, setSystemDark] = useState(() => window.matchMedia(query).matches)

  useEffect(() => {
    const mq = window.matchMedia(query)
    const h = (e: MediaQueryListEvent) => setSystemDark(e.matches)
    mq.addEventListener('change', h)
    return () => mq.removeEventListener('change', h)
  }, [])

  const theme: Theme = pref === 'system' ? (systemDark ? 'dark' : 'light') : pref

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('theme', pref)
    } catch {
      /* ignore */
    }
  }, [theme, pref])

  const toggle = () => setPref(theme === 'dark' ? 'light' : 'dark')

  return <ThemeContext.Provider value={{ theme, pref, setPref, toggle }}>{children}</ThemeContext.Provider>
}