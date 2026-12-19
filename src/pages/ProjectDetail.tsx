import { ArrowLeft, ChevronLeft, ChevronRight, Pencil, Plus, Trash2, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import type { DragEvent } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import ConfirmDialog from '../components/ConfirmDialog'
import ProjectDialog from '../components/ProjectDialog'
import TaskDialog from '../components/TaskDialog'
import { useApp } from '../contexts/app'
import { useLang } from '../i18n/useLang'
import { burst, burstFrom } from '../lib/confetti'
import { formatDate, isOverdue } from '../lib/utils'
import type { Status, Task } from '../types'

const statusKey = ['s0', 's1', 's2'] as const
const priorityKey = ['pr0', 'pr1', 'pr2'] as const
const colBg = ['bg-sky/30', 'bg-coral/30', 'bg-mint/40']
const prioBar = ['border-s-[#8fe0cf]', 'border-s-[#f2c879]', 'border-s-[#ff7f73]']

export default function ProjectDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { t, lang } = useLang()
  const { projects, tasks, updateTask, deleteTask, deleteProject } = useApp()
  const [prio, setPrio] = useState('')
  const [dlg, setDlg] = useState<{ task?: Task } | null>(null)
  const [del, setDel] = useState<Task | null>(null)
  const [editProject, setEditProject] = useState(false)
  const [delProject, setDelProject] = useState(false)
  const [over, setOver] = useState<number | null>(null)

  const project = projects.find((p) => p.id === id)
  if (!project) return <Navigate to="/projects" replace />

  const all = tasks.filter((x) => x.projectId === project.id)
  const list = all.filter((x) => prio === '' || x.priority === Number(prio))
  const pc = all.length ? Math.round((all.filter((x) => x.status === 2).length / all.length) * 100) : 0

  function move(task: Task, status: Status, at?: { x: number; y: number } | Element) {
    if (task.status === status) return
    updateTask(task.id, { status })
    if (status === 2 && at) {
      if (at instanceof Element) burstFrom(at)
      else burst(at.x, at.y)
    }
  }

  function drop(e: DragEvent, status: Status) {
    e.preventDefault()
    setOver(null)
    const task = tasks.find((x) => x.id === e.dataTransfer.getData('text/plain'))
    if (task) move(task, status, { x: e.clientX, y: e.clientY })
  }

  return (
    <div className="space-y-5">
      <Link to="/projects" className="inline-flex items-center gap-1 text-sm font-bold underline">
        <ArrowLeft size={16} className="rtl:rotate-180" /> {t('back')}
      </Link>

      <section className="card">
        <div className="flex flex-wrap items-center gap-3">
          <span className="size-5 shrink-0 rounded-full border-2 border-slate" style={{ background: project.color }} />
          <h1 className="me-auto min-w-0 break-words text-3xl font-bold">{project.name}</h1>
          <select className="field w-auto" aria-label={t('allPriorities')} value={prio} onChange={(e) => setPrio(e.target.value)}>
            <option value="">{t('allPriorities')}</option>
            {priorityKey.map((k, i) => <option key={k} value={i}>{t(k)}</option>)}
          </select>
          <button className="btn btn-ghost inline-flex items-center gap-1" onClick={() => setEditProject(true)}>
            <Pencil size={16} /> {t('edit')}
          </button>
          <button className="btn btn-ghost inline-flex items-center gap-1" onClick={() => setDelProject(true)}>
            <Trash2 size={16} /> {t('remove')}
          </button>
          <button className="btn inline-flex items-center gap-1" onClick={() => setDlg({})}>
            <Plus size={18} /> {t('newTask')}
          </button>
        </div>
        {project.desc && <p className="mt-1 text-slate">{project.desc}</p>}
        <div className="mt-3 flex items-center gap-3">
          <div className="h-3 flex-1 overflow-hidden rounded-full border-2 border-slate bg-card">
            <div className="h-full bg-coral transition-all duration-700" style={{ width: `${pc}%` }} />
          </div>
          <b>{pc}%</b>
        </div>
        <p className="mt-2 flex flex-wrap gap-2 text-sm">
          {statusKey.map((k, s) => (
            <span key={k} className="chip">{t(k)} {all.filter((x) => x.status === s).length}</span>
          ))}
        </p>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        {statusKey.map((k, s) => {
          const col = list.filter((x) => x.status === s)
          return (
            <section
              key={k}
              aria-label={t(k)}
              className={`rounded-3xl border-2 border-slate p-3 transition ${colBg[s]} ${over === s ? 'scale-[1.01] ring-4 ring-coral/60' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setOver(s) }}
              onDragLeave={() => setOver(null)}
              onDrop={(e) => drop(e, s as Status)}
            >
              <h2 className="mb-2 flex items-center justify-between font-bold">
                {t(k)} <span className="chip">{col.length}</span>
              </h2>
              <div className="space-y-2">
                {col.map((x) => (
                  <article
                    key={x.id}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData('text/plain', x.id)}
                    className={`animate-pop cursor-grab rounded-2xl border-2 border-s-8 border-slate bg-card p-3 shadow-[3px_3px_0_var(--color-slate)] active:cursor-grabbing ${prioBar[x.priority]}`}
                  >
                    <p className="break-words font-semibold">{x.title}</p>
                    <p className="mt-2 flex flex-wrap gap-1.5 text-xs">
                      <span className="chip">{t(priorityKey[x.priority])}</span>
                      <span className={`chip inline-flex items-center gap-1 ${isOverdue(x) ? 'bg-coral!' : ''}`}>
                        {isOverdue(x) && <TriangleAlert size={12} />}
                        {formatDate(x.due, lang)}
                      </span>
                    </p>
                    <div className="mt-2 flex items-center gap-1">
                      <button disabled={s === 0} className="rounded-lg p-1.5 hover:bg-sky/50 disabled:opacity-30" aria-label={t('movePrev')} onClick={() => move(x, (s - 1) as Status)}>
                        <ChevronRight size={16} className="ltr:rotate-180" />
                      </button>
                      <button disabled={s === 2} className="rounded-lg p-1.5 hover:bg-mint disabled:opacity-30" aria-label={t('moveNext')} onClick={(e) => move(x, (s + 1) as Status, e.currentTarget)}>
                        <ChevronLeft size={16} className="ltr:rotate-180" />
                      </button>
                      <span className="ms-auto flex">
                        <button className="rounded-lg p-1.5 hover:bg-sky/50" aria-label={`${t('edit')}: ${x.title}`} onClick={() => setDlg({ task: x })}>
                          <Pencil size={15} />
                        </button>
                        <button className="rounded-lg p-1.5 hover:bg-coral/50" aria-label={`${t('remove')}: ${x.title}`} onClick={() => setDel(x)}>
                          <Trash2 size={15} />
                        </button>
                      </span>
                    </div>
                  </article>
                ))}
                {!col.length && <p className="rounded-2xl border-2 border-dashed border-slate/50 p-4 text-center text-sm text-slate">{t('colEmpty')}</p>}
              </div>
            </section>
          )
        })}
      </div>

      {dlg && <TaskDialog task={dlg.task} projectId={project.id} onClose={() => setDlg(null)} />}
      {del && <ConfirmDialog text={t('confirmTask')} onConfirm={() => deleteTask(del.id)} onClose={() => setDel(null)} />}
      {editProject && <ProjectDialog project={project} onClose={() => setEditProject(false)} />}
      {delProject && (
        <ConfirmDialog
          text={t('confirmProject')}
          onConfirm={() => {
            deleteProject(project.id)
            navigate('/projects', { replace: true })
          }}
          onClose={() => setDelProject(false)}
        />
      )}
    </div>
  )
}