import { Check, ChevronLeft, ChevronRight, Pencil, Plus, Trash2, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ConfirmDialog from '../components/ConfirmDialog'
import TaskDialog from '../components/TaskDialog'
import { useApp } from '../contexts/app'
import { useLang } from '../i18n/useLang'
import { burstFrom } from '../lib/confetti'
import { LOCALES, addDays, formatDate, isOverdue, todayISO } from '../lib/utils'
import type { Task } from '../types'
import Companion from '../components/Companion'
const statusKey = ['s0', 's1', 's2'] as const
const priorityKey = ['pr0', 'pr1', 'pr2'] as const
const PAGE = 10

export default function Tasks() {
  const { t, lang } = useLang()
  const { projects, tasks, updateTask, deleteTask } = useApp()
  const [params] = useSearchParams()
  const query = (params.get('q') ?? '').trim().toLowerCase()
  const [f, setF] = useState({ status: '', priority: '', project: '', due: '', overdue: false })
  const [page, setPage] = useState(0)
  const [dlg, setDlg] = useState<{ task?: Task } | null>(null)
  const [del, setDel] = useState<Task | null>(null)

  const upd = (p: Partial<typeof f>) => {
    setF({ ...f, ...p })
    setPage(0)
  }

  const filtered = tasks
    .filter(
      (x) =>
        (f.status === '' || x.status === +f.status) &&
        (f.priority === '' || x.priority === +f.priority) &&
        (!f.project || (f.project === 'inbox' ? !x.projectId : x.projectId === f.project)) &&
        (!f.overdue || isOverdue(x)) &&
        (f.due === '' || (f.due === 'today' ? x.due === todayISO() : !!x.due && x.due <= addDays(7))) &&
        x.title.toLowerCase().includes(query),
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE))
  const cur = Math.min(page, pages - 1)
  const rows = filtered.slice(cur * PAGE, (cur + 1) * PAGE)
  const fmt = new Intl.DateTimeFormat(LOCALES[lang], { day: 'numeric', month: 'short' })

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="me-auto text-3xl font-bold">{t('tasks')}</h1>
        <button className="btn inline-flex items-center gap-1" onClick={() => setDlg({})}>
          <Plus size={18} /> {t('newTask')}
        </button>
      </div>

      <div className="card flex flex-wrap items-center gap-3">
        <select className="field w-auto" aria-label={t('status')} value={f.status} onChange={(e) => upd({ status: e.target.value })}>
          <option value="">{t('allStatuses')}</option>
          {statusKey.map((k, i) => <option key={k} value={i}>{t(k)}</option>)}
        </select>
        <select className="field w-auto" aria-label={t('priority')} value={f.priority} onChange={(e) => upd({ priority: e.target.value })}>
          <option value="">{t('allPriorities')}</option>
          {priorityKey.map((k, i) => <option key={k} value={i}>{t(k)}</option>)}
        </select>
        <select className="field w-auto" aria-label={t('project')} value={f.project} onChange={(e) => upd({ project: e.target.value })}>
          <option value="">{t('allProjects')}</option>
                    <option value="inbox">{t('inbox')}</option>
          {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <select className="field w-auto" aria-label={t('due')} value={f.due} onChange={(e) => upd({ due: e.target.value })}>
          <option value="">{t('dueAll')}</option>
          <option value="today">{t('dueToday')}</option>
          <option value="week">{t('dueWeek')}</option>
        </select>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={f.overdue} onChange={(e) => upd({ overdue: e.target.checked })} /> {t('onlyOverdue')}
        </label>
      </div>

      <div className="card overflow-x-auto p-0">
        <table className="w-full min-w-[760px] text-start">
          <thead className="bg-sky/30 text-sm">
            <tr>
              {(['taskTitle', 'project', 'status', 'priority', 'due', 'created', 'actions'] as const).map((k) => (
                <th key={k} className="px-3 py-2 text-start font-bold">{t(k)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((x) => {
              const p = projects.find((y) => y.id === x.projectId)
              return (
               <tr key={x.id} className="border-t border-line"> 
                  <td className="px-3 py-2 font-semibold">
                    <span className={x.status === 2 ? 'text-slate line-through' : ''}>{x.title}</span>
                  </td>
                  <td className="px-3 py-2">
                    <span className="flex items-center gap-2">
                      <span className="size-3 rounded-full border border-slate" style={{ background: p?.color }} />
                      {p?.name ?? t('inbox')}
                    </span>
                  </td>
                  <td className="px-3 py-2"><span className="chip">{t(statusKey[x.status])}</span></td>
                  <td className="px-3 py-2"><span className="chip">{t(priorityKey[x.priority])}</span></td>
                  <td className="px-3 py-2">
                    <span className={`chip inline-flex items-center gap-1 ${isOverdue(x) ? 'bg-coral!' : ''}`}>
                      {isOverdue(x) && <TriangleAlert size={12} />}
                      {formatDate(x.due, lang)}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-sm text-slate">{fmt.format(new Date(x.createdAt))}</td>
                  <td className="px-3 py-2">
                    <span className="flex">
                      {x.status !== 2 && (
                        <button
                          className="rounded-lg p-2 hover:bg-mint"
                          aria-label={`${t('markDone')}: ${x.title}`}
                          onClick={(e) => {
                            updateTask(x.id, { status: 2 })
                            burstFrom(e.currentTarget)
                          }}
                        >
                          <Check size={16} />
                        </button>
                      )}
                      <button className="rounded-lg p-2 hover:bg-sky/50" aria-label={`${t('edit')}: ${x.title}`} onClick={() => setDlg({ task: x })}>
                        <Pencil size={16} />
                      </button>
                      <button className="rounded-lg p-2 hover:bg-coral/50" aria-label={`${t('remove')}: ${x.title}`} onClick={() => setDel(x)}>
                        <Trash2 size={16} />
                      </button>
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
     {!rows.length &&
  (tasks.length === 0 ? (
    <div className="flex flex-col items-center px-6 py-10 text-center">
      <Companion className="w-32" />
      <p className="mb-4 mt-2 font-bold">{t('noTasks')}</p>
      <button className="btn" onClick={() => setDlg({})}>{t('newTask')}</button>
    </div>
  ) : (
    <p className="p-6 text-center text-slate">{t('noMatch')}</p>
  ))}
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button className="btn btn-ghost inline-flex items-center gap-1" disabled={cur === 0} onClick={() => setPage(cur - 1)}>
            <ChevronRight size={16} className="ltr:rotate-180" /> {t('prev')}
          </button>
          <span className="font-bold" dir="ltr">{cur + 1} / {pages}</span>
          <button className="btn btn-ghost inline-flex items-center gap-1" disabled={cur >= pages - 1} onClick={() => setPage(cur + 1)}>
            {t('next')} <ChevronLeft size={16} className="ltr:rotate-180" />
          </button>
        </div>
      )}

      {dlg && <TaskDialog task={dlg.task} onClose={() => setDlg(null)} />}
      {del && <ConfirmDialog text={t('confirmTask')} onConfirm={() => deleteTask(del.id)} onClose={() => setDel(null)} />}
    </div>
  )
}