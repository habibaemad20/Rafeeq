import { FolderKanban, LayoutDashboard, ListChecks, LogOut, Settings, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useApp } from '../contexts/app'
import type { Key } from '../i18n/dictionaries'
import { useLang } from '../i18n/useLang'
import Companion from './Companion'
import LanguageSwitcher from './LanguageSwitcher'
import Logo from './Logo'

const links: { to: string; key: Key; icon: LucideIcon }[] = [
  { to: '/dashboard', key: 'dashboard', icon: LayoutDashboard },
  { to: '/projects', key: 'projects', icon: FolderKanban },
  { to: '/tasks', key: 'tasks', icon: ListChecks },
  { to: '/settings', key: 'settings', icon: Settings },
]
const tips: Key[] = ['tip1', 'tip2', 'tip3']

interface Props {
  open: boolean
  collapsed: boolean
  onClose: () => void
}

export default function Sidebar({ open, collapsed, onClose }: Props) {
  const { t, lang } = useLang()
  const { user, projects, tasks, logout } = useApp()
  const [tip, setTip] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setTip((x) => (x + 1) % tips.length), 9000)
    return () => clearInterval(id)
  }, [])

  const openCount = tasks.filter((x) => x.status !== 2).length
  const hide = ['ar', 'he', 'fa', 'ur'].includes(lang) ? 'translate-x-full' : '-translate-x-full'
  const label = collapsed ? 'md:hidden' : ''

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-ink/40 md:hidden" onClick={onClose} aria-hidden="true" />}
      <aside
        aria-label={t('navMain')}
        className={`fixed inset-y-0 start-0 z-40 flex w-72 flex-col gap-4 overflow-y-auto border-e-2 border-slate bg-card p-4 transition-transform duration-300 md:sticky md:top-0 md:h-screen md:translate-x-0 md:transition-[width] ${
          open ? 'translate-x-0' : hide
        } ${collapsed ? 'md:w-[88px]' : 'md:w-72'}`}
      >
        <div className={`flex items-center justify-between ${collapsed ? 'md:justify-center' : ''}`}>
          <span className="flex items-center gap-2 text-2xl font-bold">
            <Logo size={34} /> <span className={label}>{t('brand')}</span>
          </span>
          <button className="rounded-lg p-1 hover:bg-sky/50 md:hidden" onClick={onClose} aria-label={t('close')}>
            <X size={22} />
          </button>
        </div>

        <nav className="flex flex-col gap-1">
          {links.map(({ to, key, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              title={t(key)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-2xl border-2 px-3 py-2.5 font-semibold transition ${
                  isActive ? 'border-slate bg-mint shadow-[3px_3px_0_var(--color-slate)]' : 'border-transparent hover:bg-sky/40'
                } ${collapsed ? 'md:justify-center' : ''}`
              }
            >
              <Icon size={20} className="shrink-0" />
              <span className={label}>{t(key)}</span>
              {key === 'tasks' && openCount > 0 && <span className={`chip ms-auto bg-coral! ${label}`}>{openCount}</span>}
            </NavLink>
          ))}
        </nav>

        {projects.length > 0 && (
          <div className={collapsed ? 'md:hidden' : ''}>
            <p className="mb-1 px-3 text-xs font-bold text-slate">{t('myProjects')}</p>
            {projects.slice(0, 5).map((p) => (
              <NavLink key={p.id} to={`/projects/${p.id}`} onClick={onClose} className="flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm hover:bg-sky/40">
                <span className="size-3 shrink-0 rounded-full border-2 border-slate" style={{ background: p.color }} />
                <span className="truncate">{p.name}</span>
              </NavLink>
            ))}
          </div>
        )}

        <div className={`mt-auto ${collapsed ? 'md:hidden' : ''}`}>
          <div className="rounded-2xl border-2 border-slate bg-linear-to-br from-sky/60 to-mint/60 p-3">
            <div className="flex items-end gap-2">
              <Companion className="w-16 shrink-0" />
              <div className="relative flex-1 rounded-xl border-2 border-slate bg-white px-3 py-2 text-xs">
                <p className="font-bold">{t('tipTitle')}</p>
                <p key={tip} className="animate-pop">{t(tips[tip])}</p>
              </div>
            </div>
          </div>
        </div>

        <div className={`flex items-center gap-2 rounded-2xl border-2 border-slate p-2 ${collapsed ? 'md:flex-col' : ''}`}>
          <span className="grid size-10 shrink-0 place-items-center rounded-full border-2 border-slate bg-coral font-bold">
            {user?.name.trim().charAt(0).toUpperCase()}
          </span>
          <div className={`min-w-0 flex-1 ${label}`}>
            <p className="truncate text-sm font-bold">{user?.name}</p>
            <p className="truncate text-xs text-slate" dir="ltr">{user?.email}</p>
          </div>
          <LanguageSwitcher up />
          <button className="rounded-lg p-2 hover:bg-coral/50" onClick={logout} aria-label={t('logout')} title={t('logout')}>
            <LogOut size={18} />
          </button>
        </div>
      </aside>
    </>
  )
}