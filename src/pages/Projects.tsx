import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Companion from '../components/Companion'
import ConfirmDialog from '../components/ConfirmDialog'
import ProjectDialog from '../components/ProjectDialog'
import { useApp } from '../contexts/app'
import { useLang } from '../i18n/useLang'
import type { Project } from '../types'
import { LOCALES } from '../lib/utils'
export default function Projects() {
  const { t, lang } = useLang()
  const { projects, tasks, deleteProject } = useApp()
  const [q, setQ] = useState('')
  const [sort, setSort] = useState<'recent' | 'name'>('recent')
  const [dlg, setDlg] = useState<{ project?: Project } | null>(null)
  const [del, setDel] = useState<Project | null>(null)

  const list = projects
    .filter((p) => p.name.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : b.updatedAt.localeCompare(a.updatedAt)))
  const fmt = new Intl.DateTimeFormat(LOCALES[lang], { day: 'numeric', month: 'short' })

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="me-auto text-3xl font-bold">{t('projects')}</h1>
        <div className="relative">
          <Search size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate" />
          <input className="field ps-10" placeholder={t('searchPh')} aria-label={t('searchPh')} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="field w-auto" aria-label={t('sortRecent')} value={sort} onChange={(e) => setSort(e.target.value as 'recent' | 'name')}>
          <option value="recent">{t('sortRecent')}</option>
          <option value="name">{t('sortName')}</option>
        </select>
        <button className="btn inline-flex items-center gap-1" onClick={() => setDlg({})}>
          <Plus size={18} /> {t('newProject')}
        </button>
      </div>

      {list.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p, i) => {
            const all = tasks.filter((x) => x.projectId === p.id)
            const d = all.filter((x) => x.status === 2).length
            const pc = all.length ? Math.round((d / all.length) * 100) : 0
            return (
              <article key={p.id} className="card animate-pop flex flex-col overflow-hidden p-0" style={{ animationDelay: `${i * 60}ms` }}>
                <div className="h-3 border-b-2 border-slate" style={{ background: p.color }} />
                <div className="flex flex-1 flex-col p-4">
                  <Link to={`/projects/${p.id}`} className="text-xl font-bold hover:underline">{p.name}</Link>
                  <p className="mt-1 line-clamp-2 min-h-10 text-sm text-slate">{p.desc}</p>
                  <div className="mt-3 flex justify-between text-sm">
                    <span>{t('taskCountN').replace('{n}', String(all.length))}</span>
                    <span className="font-bold">{pc}%</span>
                  </div>
                  <div className="mt-1 h-3 overflow-hidden rounded-full border-2 border-slate bg-card">
                    <div className="h-full bg-coral transition-all duration-700" style={{ width: `${pc}%` }} />
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xs text-slate">{t('updatedAt')}: {fmt.format(new Date(p.updatedAt))}</span>
                    <span className="flex gap-1">
                      <button className="rounded-lg p-2 hover:bg-sky/50" onClick={() => setDlg({ project: p })} aria-label={`${t('edit')}: ${p.name}`}>
                        <Pencil size={16} />
                      </button>
                      <button className="rounded-lg p-2 hover:bg-coral/50" onClick={() => setDel(p)} aria-label={`${t('remove')}: ${p.name}`}>
                        <Trash2 size={16} />
                      </button>
                    </span>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="card flex flex-col items-center py-10 text-center">
          <Companion className="w-36" />
          <h2 className="mt-2 text-xl font-bold">{t('noProjectsYet')}</h2>
          <p className="mb-4 max-w-sm text-slate">{t('noProjectsHint')}</p>
          <button className="btn" onClick={() => setDlg({})}>{t('newProject')}</button>
        </div>
      )}

      {dlg && <ProjectDialog project={dlg.project} onClose={() => setDlg(null)} />}
      {del && <ConfirmDialog text={t('confirmProject')} onConfirm={() => deleteProject(del.id)} onClose={() => setDel(null)} />}
    </div>
  )
}