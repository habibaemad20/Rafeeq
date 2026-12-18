import { Check, Globe } from 'lucide-react'
import { useState } from 'react'
import { dictionaries } from '../i18n/dictionaries'
import type { Lang } from '../i18n/dictionaries'
import { langName } from '../i18n/names'
import { useLang } from '../i18n/useLang'
import { useDismiss } from './useDismiss'

const langs = Object.keys(dictionaries) as Lang[]

export default function LanguageSwitcher({ className = '', up = false }: { className?: string; up?: boolean }) {
  const { lang, setLang, t } = useLang()
  const [open, setOpen] = useState(false)
  const ref = useDismiss<HTMLDivElement>(open, () => setOpen(false))

  return (
    <div className={`relative ${className}`} ref={ref}>
      <button
        className="btn btn-ghost inline-flex items-center gap-1 px-3! py-2!"
        onClick={() => setOpen(!open)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t('language')}
      >
        <Globe size={18} /> <span className="text-sm">{lang.toUpperCase()}</span>
      </button>
      {open && (
        <ul
          role="menu"
          className={`card animate-pop absolute end-0 z-40 w-44 p-1.5 ${up ? 'bottom-full mb-2' : 'top-full mt-2'}`}
        >
          {langs.map((l) => (
            <li key={l} role="none">
              <button
                role="menuitemradio"
                aria-checked={l === lang}
                onClick={() => {
                  setLang(l)
                  setOpen(false)
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-start font-semibold hover:bg-sky/40 ${l === lang ? 'bg-mint/50' : ''}`}
              >
                {langName(l)} {l === lang && <Check size={16} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}