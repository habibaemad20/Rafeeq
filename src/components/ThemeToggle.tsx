import { Check, Monitor, Moon, Sun } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useState } from 'react'
import type { Key } from '../i18n/dictionaries'
import { useLang } from '../i18n/useLang'
import type { Pref } from '../theme/context'
import { useTheme } from '../theme/useTheme'
import { useDismiss } from './useDismiss'

const options: { value: Pref; key: Key; icon: LucideIcon }[] = [
  { value: 'system', key: 'themeSystem', icon: Monitor },
  { value: 'light', key: 'themeLight', icon: Sun },
  { value: 'dark', key: 'themeDark', icon: Moon },
]

export default function ThemeToggle({ className = '' }: { className?: string }) {
  const { t } = useLang()
  const { theme, pref, setPref } = useTheme()
  const [open, setOpen] = useState(false)
  const ref = useDismiss<HTMLDivElement>(open, () => setOpen(false))

  return (
    <div className={`relative ${className}`} ref={ref}>
      <button
        className="btn btn-ghost px-2.5! py-2!"
        onClick={() => setOpen(!open)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t('theme')}
        title={t('theme')}
      >
        {theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
      </button>
      {open && (
        <ul role="menu" className="card animate-pop absolute end-0 top-full z-40 mt-2 w-48 p-1.5">
          {options.map(({ value, key, icon: Icon }) => (
            <li key={value} role="none">
              <button
                role="menuitemradio"
                aria-checked={pref === value}
                onClick={() => {
                  setPref(value)
                  setOpen(false)
                }}
                className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-start font-semibold hover:bg-sky/40 ${pref === value ? 'bg-mint/50' : ''}`}
              >
                <Icon size={18} /> {t(key)} {pref === value && <Check size={16} className="ms-auto" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}