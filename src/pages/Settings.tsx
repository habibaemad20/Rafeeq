import { Download, Trash2, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import ThemeToggle from '../components/ThemeToggle'
import { useApp } from '../contexts/app'
import { useToast } from '../contexts/toast'
import { languages } from '../i18n/dictionaries'
import { useLang } from '../i18n/useLang'
import { FOCUS_OPTIONS, getFocus, getRoam, setFocus, setRoam } from '../lib/prefs'

export default function Settings() {
  const { t, lang, setLang } = useLang()
  const { user, projects, tasks, updateUser, deleteAccount, importData } = useApp()
  const toast = useToast()
  const [name, setName] = useState(user?.name ?? '')
  const [focus, setFocusState] = useState(getFocus)
  const [roam, setRoamState] = useState(getRoam)
  const [del, setDel] = useState(false)
  const file = useRef<HTMLInputElement>(null)

  function save(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    updateUser(name)
    toast(t('saved'))
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify({ projects, tasks }, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'rafeeq-backup.json'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  async function onImport(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    toast(t(importData(await f.text()) ? 'importOk' : 'importErr'))
    e.target.value = ''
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
          <button className="btn" disabled={!name.trim()}>{t('save')}</button>
        </form>
      </section>

      <section className="card">
        <h2 className="mb-3 text-xl font-bold">{t('appearance')}</h2>
        <p className="mb-1 text-sm font-semibold">{t('theme')}</p>
        <ThemeToggle />
        <p className="mb-1 mt-4 text-sm font-semibold">{t('language')}</p>
        <div className="flex flex-wrap gap-2">
          {languages.map((l) => (
            <button key={l.code} className={`btn ${lang === l.code ? '' : 'btn-ghost'}`} aria-pressed={lang === l.code} onClick={() => setLang(l.code)}>
              {l.label}
            </button>
          ))}
        </div>
        <p className="mb-1 mt-4 text-sm font-semibold">{t('focusLen')}</p>
        <div className="flex flex-wrap gap-2">
          {FOCUS_OPTIONS.map((n) => (
            <button
              key={n}
              aria-pressed={focus === n}
              className={`btn ${focus === n ? '' : 'btn-ghost'}`}
              onClick={() => {
                setFocus(n)
                setFocusState(n)
                toast(t('saved'))
              }}
            >
              {t('minutesN').replace('{n}', String(n))}
            </button>
          ))}
        </div>
        <label className="mt-4 flex items-center gap-2 text-sm font-semibold">
          <input
            type="checkbox"
            checked={roam}
            onChange={(e) => {
              setRoam(e.target.checked)
              setRoamState(e.target.checked)
            }}
          />
          {t('roamToggle')}
        </label>
      </section>

      <section className="card">
        <h2 className="text-xl font-bold">{t('dataTitle')}</h2>
        <p className="mb-3 text-sm text-slate">{t('dataHint')}</p>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-ghost inline-flex items-center gap-1" onClick={exportJson}>
            <Download size={18} /> {t('exportData')}
          </button>
          <button className="btn btn-ghost inline-flex items-center gap-1" onClick={() => file.current?.click()}>
            <Upload size={18} /> {t('importData')}
          </button>
          <input ref={file} type="file" accept="application/json" hidden onChange={onImport} />
        </div>
      </section>

      <section className="card border-danger!">
        <h2 className="text-xl font-bold">{t('dangerZone')}</h2>
        <p className="mb-3 text-sm text-slate">{t('deleteAccountHint')}</p>
        <button className="btn inline-flex items-center gap-1 bg-danger-soft!" onClick={() => setDel(true)}>
          <Trash2 size={18} /> {t('deleteAccount')}
        </button>
      </section>

      {del && <ConfirmDialog text={t('confirmAccount')} onConfirm={deleteAccount} onClose={() => setDel(false)} />}
    </div>
  )
}