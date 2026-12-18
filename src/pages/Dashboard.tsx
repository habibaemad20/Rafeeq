import { AlarmClock, Check, Flame, FolderKanban, Hourglass, ListChecks, Play, Plus, Sparkles, TriangleAlert } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import Companion from '../components/Companion'
import FocusTimer from '../components/FocusTimer'
import { useApp } from '../contexts/app'
import type { Key } from '../i18n/dictionaries'
import { useLang } from '../i18n/useLang'
import { LOCALES, addDays, formatDate, isOverdue, pickNextStep } from '../lib/utils'

const statusKey = ['s0', 's1', 's2'] as const
const priorityKey = ['pr0', 'pr1', 'pr2'] as const
const dotBg = ['bg-sky', 'bg-coral', 'bg-mint']

export default function Dashboard() {
  const { t, lang } = useLang()
  const { user, projects, tasks, addTask, updateTask } = useApp()
  const [title, setTitle] = useState('')

  const next = pickNextStep(tasks)
  const nextProject = projects.find((p) => p.id === next?.projectId)
  const count = (s: number) => tasks.filter((x) => x.status === s).length
  const rate = tasks.length ? Math.round((count(2) / tasks.length) * 100) : 0
  const overdueN = tasks.filter(isOverdue).length
  const soon = tasks
    .filter((x) => x.status !== 2 && x.due)
    .sort((a, b) => a.due.localeCompare(b.due))
    .slice(0, 4)

  const msg = !tasks.length
    ? t('msgEmpty')
    : overdueN
      ? t('msgOverdue').replace('{n}', String(overdueN))
      : rate === 100
        ? t('msgAllDone')
        : t('msgKeep').replace('{n}', String(rate))

  const fmtDay = new Intl.DateTimeFormat(LOCALES[lang], { weekday: 'short' })
  const week = Array.from({ length: 7 }, (_, k) => {
    const day = addDays(k - 6)
    return {
      label: fmtDay.format(new Date(day + 'T00:00')),
      n: tasks.filter((x) => x.completedAt?.slice(0, 10) === day).length,
    }
  })
  const weekTotal = week.reduce((s, w) => s + w.n, 0)

  const doneDays = new Set(tasks.map((x) => x.completedAt?.slice(0, 10)))
  let streak = 0
  for (let i = doneDays.has(addDays(0)) ? 0 : 1; doneDays.has(addDays(-i)); i++) streak++

  const stats: { label: Key; value: number; bg: string; icon: LucideIcon }[] = [
    { label: 'statProjects', value: projects.length, bg: 'bg-sky', icon: FolderKanban },
    { label: 'statTasks', value: tasks.length, bg: 'bg-coral', icon: ListChecks },
    { label: 'statDoing', value: count(1), bg: 'bg-sun', icon: Hourglass },
    { label: 'statOverdue', value: overdueN, bg: 'bg-mint', icon: AlarmClock },
  ]

  const chart = tasks.length
    ? [
        { name: 's0', value: count(0), color: 'var(--color-sky)' },
        { name: 's1', value: count(1), color: 'var(--color-coral)' },
        { name: 's2', value: count(2), color: 'var(--color-mint)' },
      ]
    : [{ name: 'empty', value: 1, color: 'var(--color-line)' }]

  function quickAdd(e: FormEvent) {
    e.preventDefault()
    const v = title.trim()
    if (!v || !projects[0]) return
    addTask({ projectId: projects[0].id, title: v })
    setTitle('')
  }

  return (
    <div className="space-y-5">
      <section className="card flex items-center gap-3 overflow-hidden sm:gap-4">
        <Companion mood={overdueN ? 'idle' : 'happy'} className="w-20 shrink-0 sm:w-24 md:w-28" />
        <div className="min-w-0">
          <h1 className="break-words text-xl font-bold sm:text-2xl md:text-3xl">{t('hello')} {user?.name}</h1>
          <p className="mt-2 rounded-2xl border-2 border-slate bg-mint/60 px-4 py-2 text-sm sm:text-base">{msg}</p>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        <section className="card animate-pop min-w-0 md:col-span-2">
          <p className="mb-1 flex items-center gap-1 text-sm font-bold text-slate">
            <Sparkles size={16} /> {t('nextStep')}
          </p>
          {next ? (
            <>
              <h2 className="break-words text-2xl font-bold">{next.title}</h2>
              <p className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                {nextProject && (
                  <span className="flex items-center gap-1">
                    <span className="size-3 rounded-full border border-slate" style={{ background: nextProject.color }} />
                    {nextProject.name}
                  </span>
                )}
                <span className="chip">{t(priorityKey[next.priority])}</span>
                <span className="chip">{t(statusKey[next.status])}</span>
                <span className={`chip inline-flex items-center gap-1 ${isOverdue(next) ? 'bg-coral!' : ''}`}>
                  {isOverdue(next) && <TriangleAlert size={13} />}
                  {isOverdue(next) && `${t('overdue')} · `}
                  {formatDate(next.due, lang)}
                </span>
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {next.status === 0 && (
                  <button className="btn inline-flex items-center gap-1" onClick={() => updateTask(next.id, { status: 1 })}>
                    <Play size={18} /> {t('startTask')}
                  </button>
                )}
                <button className="btn btn-ghost inline-flex items-center gap-1" onClick={() => updateTask(next.id, { status: 2 })}>
                  <Check size={18} /> {t('doneTask')}
                </button>
              </div>
            </>
          ) : (
            <p className="text-lg">{t('nextStepEmpty')}</p>
          )}
        </section>
        <FocusTimer />
      </div>

      <form onSubmit={quickAdd} className="flex gap-2">
        <input
          className="field"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={projects[0] ? t('quickAddPh') : t('noProjects')}
          disabled={!projects[0]}
          aria-label={t('quickAddPh')}
        />
        <button className="btn inline-flex items-center gap-1" disabled={!projects[0]}>
          <Plus size={18} /> {t('add')}
        </button>
      </form>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        {stats.map((s, i) => (
          <div key={s.label} className={`card animate-pop ${s.bg}`} style={{ animationDelay: `${i * 70}ms` }}>
            <span className="grid size-10 place-items-center rounded-xl border-2 border-slate bg-card/60">
              <s.icon size={20} />
            </span>
            <p className="mt-2 text-sm">{t(s.label)}</p>
            <p className="text-3xl font-bold">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <section className="card min-w-0 md:col-span-2">
          <h2 className="mb-2 font-bold">{t('weekTitle')}</h2>
          <div className="h-40" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={week}>
                <XAxis dataKey="label" interval={0} tickLine={false} axisLine={false} tick={{ fill: 'var(--color-slate)', fontSize: 12 }} />
                <YAxis hide allowDecimals={false} />
                <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ background: 'var(--color-card)', border: '2px solid var(--color-slate)', borderRadius: 12 }} />
                <Bar dataKey="n" fill="var(--color-coral)" stroke="var(--color-slate)" strokeWidth={2} radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          {weekTotal === 0 && <p className="text-sm text-slate">{t('noActivity')}</p>}
        </section>

        <section className="card flex min-w-0 flex-col items-center justify-center bg-sun text-center">
          <span className="grid size-14 place-items-center rounded-2xl border-2 border-slate bg-card/60">
            <Flame size={28} />
          </span>
          <p className="mt-2 text-4xl font-bold">{streak}</p>
          <p className="text-sm">{t('streak')}</p>
        </section>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <section className="card min-w-0">
          <div className="flex flex-wrap items-center gap-4">
            <div className="size-28 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={chart} dataKey="value" innerRadius="60%" outerRadius="100%" stroke="var(--color-slate)" strokeWidth={2}>
                    {chart.map((c) => <Cell key={c.name} fill={c.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="min-w-0 text-sm">
              <p className="text-lg font-bold">{t('rate')} {rate}%</p>
              {[0, 1, 2].map((s) => (
                <p key={s} className="flex items-center gap-2">
                  <span className={`size-3 shrink-0 rounded-full border border-slate ${dotBg[s]}`} /> {t(statusKey[s])} {count(s)}
                </p>
              ))}
            </div>
          </div>
        </section>

        <section className="card min-w-0">
          <h2 className="mb-3 font-bold">{t('projectsProgress')}</h2>
          {projects.length ? (
            projects.map((p) => {
              const all = tasks.filter((x) => x.projectId === p.id)
              const d = all.filter((x) => x.status === 2).length
              const pc = all.length ? Math.round((d / all.length) * 100) : 0
              return (
                <div key={p.id} className="mb-3 last:mb-0">
                  <div className="flex justify-between gap-2 text-sm">
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="size-3 shrink-0 rounded-full border border-slate" style={{ background: p.color }} />
                      <span className="truncate">{p.name}</span>
                    </span>
                    <span className="shrink-0">{d}/{all.length}</span>
                  </div>
                  <div className="mt-1 h-3 overflow-hidden rounded-full border-2 border-slate bg-card">
                    <div className="h-full bg-coral transition-all duration-700" style={{ width: `${pc}%` }} />
                  </div>
                </div>
              )
            })
          ) : (
            <p className="text-slate">{t('noProjects')}</p>
          )}
        </section>

        <section className="card min-w-0 md:col-span-2 xl:col-span-1">
          <h2 className="mb-2 font-bold">{t('dueSoon')}</h2>
          {soon.length ? (
            soon.map((x) => (
              <div key={x.id} className="flex items-center justify-between gap-2 border-b border-line py-2 last:border-0">
                <span className="truncate">{x.title}</span>
                <span className={`chip inline-flex shrink-0 items-center gap-1 ${isOverdue(x) ? 'bg-coral!' : ''}`}>
                  {isOverdue(x) && <TriangleAlert size={13} />}
                  {formatDate(x.due, lang)}
                </span>
              </div>
            ))
          ) : (
            <p className="text-slate">{t('nothingDue')}</p>
          )}
        </section>
      </div>
    </div>
  )
}