import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { LanguageContext } from './context'
import { RTL, dictionaries, en, languages } from './dictionaries'
import type { Key, Lang } from './dictionaries'

function initial(): Lang {
  const saved = localStorage.getItem('lang')
  if (languages.some((l) => l.code === saved)) return saved as Lang
  const nav = navigator.language.slice(0, 2)
  return languages.find((l) => l.code === nav)?.code ?? 'ar'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initial)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = RTL.includes(lang) ? 'rtl' : 'ltr'
    localStorage.setItem('lang', lang)
  }, [lang])

  const t = (key: Key): string => dictionaries[lang][key] ?? en[key] ?? key

  return <LanguageContext.Provider value={{ lang, setLang, t }}>{children}</LanguageContext.Provider>
}