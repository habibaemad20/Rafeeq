import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { LanguageContext } from './context'
import { dictionaries } from './dictionaries'
import type { Key, Lang } from './dictionaries'

const RTL = ['ar', 'he', 'fa', 'ur']

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    const v = localStorage.getItem('lang')
    return v && v in dictionaries ? (v as Lang) : 'ar'
  })

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = RTL.includes(lang) ? 'rtl' : 'ltr'
    localStorage.setItem('lang', lang)
  }, [lang])

  const t = (key: Key) => dictionaries[lang][key] ?? dictionaries.en[key]

  return <LanguageContext.Provider value={{ lang, setLang, t }}>{children}</LanguageContext.Provider>
}