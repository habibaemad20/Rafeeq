import { Check, Monitor, Moon, Sun, Trash2 } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import { useApp } from '../contexts/app'
import { dictionaries } from '../i18n/dictionaries'
import type { Key, Lang } from '../i18n/dictionaries'
import { langName } from '../i18n/names'
import { useLang } from '../i18n/useLang'
import type { Pref } from '../theme/context'
import { useTheme } from '../theme/useTheme'

const themes: { value: Pref; key: Key; icon: LucideIcon }[] = [
  { value: 'system', key: 'themeSystem', icon: Monitor },
  { value: 'light', key: 'themeLight', icon: Sun },
  { value: 'dark', key: 'themeDark', icon: Moon },
]

export default function Settings() {
  const { t, lang, setLang } = useLang()
  const { pref, setPref } = useTheme()
  const { user, updateUser, deleteAccount } = useApp()
  const [name, setName] = useState(user?.name ?? '')
  const [saved, setSaved] = useState(false)
  const [del, setDel] = useState(false)

  function save(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    updateUser(name)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <h1 className="text-3xl font-bold">{t('settings')}</h1>

      <section className="card">
        <h2 className="mb-3 text-xl font-bold">{t('profile')}</h2>
        <form onSubmit={save}>
          <label htmlFor="sn" className="mb-1 block text-sm font-semibold">{t('name')}</label>
          <input id="sn" className="field mb-3" value={name} onChange={(e) => setName(e.target.value)} />
          <label htmlFor="se" className="mb-1 block text-sm font-semibold">{t('email')}</label>
          <input id="se" className="field mb-4" value={user?.email ?? ''} disabled dir="ltr" />
          <div className="flex items-center gap-3">
            <button className="btn" disabled={!name.trim()}>{t('save')}</button>
            {saved && <span role="status" className="inline-flex items-center gap-1 font-bold"><Check size={18} /> {t('saved')}</span>}
          </div>
        </form>
      </section>

      <section className="card">
        <h2 className="mb-3 text-xl font-bold">{t('language')}</h2>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(dictionaries) as Lang[]).map((l) => (
            <button key={l} className={`btn ${lang === l ? '' : 'btn-ghost'}`} aria-pressed={lang === l} onClick={() => setLang(l)}>
              {langName(l)}
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <h2 className="mb-3 text-xl font-bold">{t('theme')}</h2>
        <div className="flex flex-wrap gap-2">
          {themes.map(({ value, key, icon: Icon }) => (
            <button
              key={value}
              className={`btn inline-flex items-center gap-1 ${pref === value ? '' : 'btn-ghost'}`}
              aria-pressed={pref === value}
              onClick={() => setPref(value)}
            >
              <Icon size={18} /> {t(key)}
            </button>
          ))}
        </div>
      </section>

      <section className="card border-[#b8433a]!">
        <h2 className="text-xl font-bold">{t('dangerZone')}</h2>
        <p className="mb-3 text-sm text-slate">{t('deleteAccountHint')}</p>
        <button className="btn inline-flex items-center gap-1 bg-[#ff8f86]!" onClick={() => setDel(true)}>
          <Trash2 size={18} /> {t('deleteAccount')}
        </button>
      </section>

      {del && <ConfirmDialog text={t('confirmAccount')} onConfirm={deleteAccount} onClose={() => setDel(false)} />}
    </div>
  )
}