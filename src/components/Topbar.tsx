import { Bell, Clock, Menu, PanelLeft, Plus, Search, TriangleAlert } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useApp } from '../contexts/app'
import { useLang } from '../i18n/useLang'
import { addDays, formatDate, isOverdue } from '../lib/utils'
import Companion from './Companion'
import LanguageSwitcher from './LanguageSwitcher'
import ProjectDialog from './ProjectDialog'
import ThemeToggle from './ThemeToggle'

export default function Topbar({ onMenu, onToggle }: { onMenu: () => void; onToggle: () => void }) {
  const { t, lang } = useLang()
  const { user, tasks } = useApp()
  const [params, setParams] = useSearchParams()
  const [bell, setBell] = useState(false)
  const [dlg, setDlg] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const search = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        search.current?.focus()
      }
      if (e.key === 'Escape') setBell(false)
    }
    const away = (e: PointerEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setBell(false)
    }
    window.addEventListener('keydown', key)
    window.addEventListener('pointerdown', away)
    return () => {
      window.removeEventListener('keydown', key)
      window.removeEventListener('pointerdown', away)
    }
  }, [])

  const alerts = tasks
    .filter((x) => x.status !== 2 && x.due && x.due <= addDays(2))
    .sort((a, b) => a.due.localeCompare(b.due))
  const date = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  }).format(new Date())
  const greet = t(new Date().getHours() < 12 ? 'greetMorning' : 'greetEvening')

  return (
    <header className="sticky top-0 z-20 border-b-2 border-slate/20 bg-paper/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
        <button className="btn btn-ghost px-2.5! py-2! md:hidden" onClick={onMenu} aria-label={t('menu')}>
          <Menu size={20} />
        </button>
        <button className="btn btn-ghost hidden px-2.5! py-2! md:inline-block" onClick={onToggle} aria-label={t('collapse')} title={t('collapse')}>
          <PanelLeft size={20} className="rtl:-scale-x-100" />
        </button>

        <div className="min-w-0">
          <p className="truncate text-xs text-slate">{date}</p>
          <p className="truncate font-bold">{greet}، {user?.name.split(' ')[0]}</p>
        </div>

        <div className="relative order-last w-full md:order-none md:ms-auto md:w-72">
          <Search size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate" />
          <input
            ref={search}
            className="field ps-10 pe-16"
            placeholder={t('searchPh')}
            aria-label={t('searchPh')}
            value={params.get('q') ?? ''}
            onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })}
          />
          <kbd className="pointer-events-none absolute end-3 top-1/2 hidden -translate-y-1/2 rounded border border-slate px-1.5 text-xs text-slate md:block" dir="ltr">
            Ctrl K
          </kbd>
        </div>

        <ThemeToggle className="ms-auto md:ms-0" />
        <LanguageSwitcher />

        <div className="relative" ref={box}>
          <button className="btn btn-ghost relative px-2.5! py-2!" onClick={() => setBell(!bell)} aria-label={t('notifications')} aria-expanded={bell}>
            <Bell size={20} />
            {alerts.length > 0 && (
              <span className="absolute -end-1 -top-1 grid size-5 place-items-center rounded-full border-2 border-slate bg-coral text-[11px] font-bold">
                {alerts.length}
              </span>
            )}
          </button>
          {bell && (
            <div className="card animate-pop absolute end-0 top-full z-30 mt-2 w-80 max-w-[85vw] p-3">
              <p className="mb-2 font-bold">{t('notifications')}</p>
              {alerts.length ? (
                alerts.slice(0, 6).map((x) => (
                  <div key={x.id} className="flex items-center gap-2 border-b border-[#e6dcbd] py-2 text-sm last:border-0">
                    {isOverdue(x) ? <TriangleAlert size={16} className="shrink-0 text-[#b8433a]" /> : <Clock size={16} className="shrink-0" />}
                    <span className="min-w-0 flex-1 truncate">{x.title}</span>
                    <span className={`chip ${isOverdue(x) ? 'bg-coral!' : ''}`}>{formatDate(x.due, lang === 'ar' ? 'ar' : 'en')}</span>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center py-3 text-center text-sm text-slate">
                  <Companion mood="happy" className="w-20" />
                  <p className="mt-1">{t('notifEmpty')}</p>
                </div>
              )}
            </div>
          )}
        </div>

        <button className="btn inline-flex items-center gap-1" onClick={() => setDlg(true)}>
          <Plus size={18} /> <span className="hidden sm:inline">{t('newProject')}</span>
        </button>
      </div>
      {dlg && <ProjectDialog onClose={() => setDlg(false)} />}
    </header>
  )
}