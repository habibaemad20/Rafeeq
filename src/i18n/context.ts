import { createContext } from 'react'
import type { Key, Lang } from './dictionaries'

export interface LangCtx {
  lang: Lang
  setLang: (l: Lang) => void
  t: (key: Key) => string
}

export const LanguageContext = createContext<LangCtx | null>(null)