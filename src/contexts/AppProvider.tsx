import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { useLang } from '../i18n/useLang'
import { load, save, sha256 } from '../lib/db'
import type { DB } from '../lib/db'
import { addDays, uid } from '../lib/utils'
import type { Priority, Project, Status, Task } from '../types'
import { AppContext } from './app'
import type { AppCtx } from './app'
import { useToast } from './toast'
export function AppProvider({ children }: { children: ReactNode }) {
  const { t } = useLang()
  const toast = useToast()
  const [db, setDb] = useState<DB>(load)

  useEffect(() => save(db), [db])

  const user = db.users.find((u) => u.id === db.session) ?? null
  const projects = user ? db.projects.filter((p) => p.userId === user.id) : []
  const tasks = user ? db.tasks.filter((x) => x.userId === user.id) : []
  const now = () => new Date().toISOString()

  const value: AppCtx = {
    user,
    projects,
    tasks,

    async signup(name, email, password) {
      const mail = email.trim().toLowerCase()
      if (db.users.some((u) => u.email === mail)) return 'errExists'
      const id = uid()
      const pid = uid()
      const ts = now()
      const hash = await sha256(password)
      const mk = (title: string, priority: Priority, due: string, status: Status = 0): Task => ({
        id: uid(), userId: id, projectId: pid, title, status, priority, due, createdAt: ts,
      })
      setDb((d) => ({
        ...d,
        session: id,
        users: [...d.users, { id, name: name.trim(), email: mail, hash }],
        projects: [
          ...d.projects,
          { id: pid, userId: id, name: t('seedProject'), desc: '', color: 'var(--color-coral)', createdAt: ts, updatedAt: ts },
        ],
        tasks: [
          ...d.tasks,
          mk(t('seedT1'), 2, addDays(1), 1),
          mk(t('seedT2'), 1, addDays(3)),
          mk(t('seedT3'), 0, ''),
        ],
      }))
      return null
    },

    async login(email, password) {
      const mail = email.trim().toLowerCase()
      const hash = await sha256(password)
      const u = db.users.find((x) => x.email === mail && x.hash === hash)
      if (!u) return 'errCreds'
      setDb((d) => ({ ...d, session: u.id }))
      return null
    },

    logout: () => setDb((d) => ({ ...d, session: null })),
    updateUser: (name) => {
      if (!user) return
      setDb((d) => ({ ...d, users: d.users.map((u) => (u.id === user.id ? { ...u, name: name.trim() } : u)) }))
    },
    deleteAccount: () => {
      if (!user) return
      setDb((d) => ({
        ...d,
        session: null,
        users: d.users.filter((u) => u.id !== user.id),
        projects: d.projects.filter((p) => p.userId !== user.id),
        tasks: d.tasks.filter((x) => x.userId !== user.id),
      }))
    },
    addProject: (p) => {
      if (!user) return
      const ts = now()
      setDb((d) => ({
        ...d,
        projects: [...d.projects, { id: uid(), userId: user.id, ...p, createdAt: ts, updatedAt: ts }],
      }))
    },
    updateProject: (id, patch) =>
      setDb((d) => ({
        ...d,
        projects: d.projects.map((p) => (p.id === id ? { ...p, ...patch, updatedAt: now() } : p)),
      })),
        deleteProject: (id) => {
      setDb((d) => ({
        ...d,
        projects: d.projects.filter((p) => p.id !== id),
        tasks: d.tasks.filter((x) => x.projectId !== id),
      }))
      toast(t('toastDeleted'))
    },

    addTask: (x) => {
      if (!user) return
      setDb((d) => ({
        ...d,
        tasks: [
          ...d.tasks,
          { id: uid(), userId: user.id, projectId: x.projectId, title: x.title, status: x.status ?? 0, priority: x.priority ?? 1, due: x.due ?? '', createdAt: now() },
        ],
      }))
      toast(t('toastAdded'))
    },

    updateTask: (id, patch) => {
      setDb((d) => ({
        ...d,
        tasks: d.tasks.map((x) =>
          x.id !== id
            ? x
            : {
                ...x,
                ...patch,
                ...(patch.status === undefined ? {} : { completedAt: patch.status === 2 ? now() : '' }),
              },
        ),
      }))
      if (patch.status === 2) toast(t('toastDone'))
    },

    deleteTask: (id) => {
      setDb((d) => ({ ...d, tasks: d.tasks.filter((x) => x.id !== id) }))
      toast(t('toastDeleted'))
    },

    importData: (raw) => {
      if (!user) return false
      try {
        const d = JSON.parse(raw) as { projects?: Project[]; tasks?: Task[] }
        if (!Array.isArray(d.projects) || !Array.isArray(d.tasks)) return false
        const ids = new Map<string, string>()
        const ts = now()
        const ps = d.projects.map((p) => {
          const id = uid()
          ids.set(p.id, id)
          return { ...p, id, userId: user.id, createdAt: p.createdAt ?? ts, updatedAt: ts }
        })
        const ks = d.tasks
          .filter((x) => ids.has(x.projectId))
          .map((x) => ({ ...x, id: uid(), userId: user.id, projectId: ids.get(x.projectId)! }))
        setDb((s) => ({ ...s, projects: [...s.projects, ...ps], tasks: [...s.tasks, ...ks] }))
        return true
      } catch {
        return false
      }
    },
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}