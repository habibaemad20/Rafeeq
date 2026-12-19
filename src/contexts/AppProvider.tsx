import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { User as AuthUser } from '@supabase/supabase-js'
import { useLang } from '../i18n/useLang'
import { supabase } from '../lib/supabase'
import { uid } from '../lib/utils'
import type { Priority, Project, Status, Task, User } from '../types'
import { AppContext } from './app'
import type { AppCtx } from './app'
import { useToast } from './toast'

interface ProjectRow {
  id: string
  user_id: string
  name: string
  description: string
  color: string
  created_at: string
  updated_at: string
}

interface TaskRow {
  id: string
  user_id: string
  project_id: string | null
  title: string
  status: number
  priority: number
  due: string | null
  created_at: string
  completed_at: string | null
}

const toProject = (r: ProjectRow): Project => ({
  id: r.id,
  userId: r.user_id,
  name: r.name,
  desc: r.description,
  color: r.color,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
})

const toTask = (r: TaskRow): Task => ({
  id: r.id,
  userId: r.user_id,
  projectId: r.project_id ?? '',
  title: r.title,
  status: r.status as Status,
  priority: r.priority as Priority,
  due: r.due ?? '',
  createdAt: r.created_at,
  completedAt: r.completed_at ?? undefined,
})

function toUser(u: AuthUser | null | undefined): User | null {
  if (!u) return null
  const email = u.email ?? ''
  const meta = u.user_metadata?.name
  const name = typeof meta === 'string' && meta.trim() ? meta : email.split('@')[0]
  return { id: u.id, email, name }
}

async function fetchAll() {
  const [p, k] = await Promise.all([
    supabase.from('projects').select('*').order('created_at'),
    supabase.from('tasks').select('*').order('created_at'),
  ])
  return {
    projects: ((p.data ?? []) as ProjectRow[]).map(toProject),
    tasks: ((k.data ?? []) as TaskRow[]).map(toTask),
    failed: !!(p.error || k.error),
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const { t } = useLang()
  const toast = useToast()
  const [user, setUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [projects, setProjects] = useState<Project[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [dataFor, setDataFor] = useState<string | null>(null)
  const seeding = useRef(false)
  const userId = user?.id ?? null
  const now = () => new Date().toISOString()

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      setUser(toUser(data.session?.user))
      setAuthReady(true)
    })
const { data } = supabase.auth.onAuthStateChange((event, session) => {
  setUser(toUser(session?.user))
  if (event === 'PASSWORD_RECOVERY' && window.location.pathname !== '/reset-password') {
    window.location.replace('/reset-password')
  }
})
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!userId) {
      setProjects([])
      setTasks([])
      setDataFor(null)
      return
    }
    if (seeding.current) return
    let off = false
    void fetchAll().then((r) => {
      if (off) return
      setProjects(r.projects)
      setTasks(r.tasks)
      setDataFor(userId)
      if (r.failed) toast(t('errGeneric'))
    })
    return () => {
      off = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId])

  async function refresh(id: string) {
    const r = await fetchAll()
    setProjects(r.projects)
    setTasks(r.tasks)
    setDataFor(id)
    if (r.failed) toast(t('errGeneric'))
  }

  async function run(q: PromiseLike<{ error: unknown }>) {
    const { error } = await q
    if (error) {
      toast(t('errGeneric'))
      if (userId) await refresh(userId)
    }
  }

  const value: AppCtx = {
    user,
    projects,
    tasks,
    loading: !authReady || (user !== null && dataFor !== user.id),

    async signup(name, email, password) {
      seeding.current = true
      try {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: { data: { name: name.trim() } },
        })
        if (error) return /registered|exists/i.test(error.message) ? 'errExists' : 'errGeneric'
        if (data.user?.identities?.length === 0) return 'errExists'
        if (!data.session || !data.user) return 'errConfirm'

        // const { data: p } = await supabase
        //   .from('projects')
        //   .insert({ name: t('seedProject'), color: '#ffa69e' })
        //   .select()
        //   .single()
        // if (p) {
        //   await supabase.from('tasks').insert([
        //     { project_id: p.id, title: t('seedT1'), priority: 2, status: 1, due: addDays(1) },
        //     { project_id: p.id, title: t('seedT2'), priority: 1, status: 0, due: addDays(3) },
        //     { project_id: p.id, title: t('seedT3'), priority: 0, status: 0 },
        //   ])
        // }
        await refresh(data.user.id)
        return null
      } finally {
        seeding.current = false
      }
    },

    async login(email, password) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      })
      if (error) {
        if (/not confirmed/i.test(error.message)) return 'errConfirm'
        return /invalid/i.test(error.message) ? 'errCreds' : 'errGeneric'
      }
      setUser(toUser(data.user))
      return null
    },

    logout: () => {
      void supabase.auth.signOut()
    },

    updateUser: (name) => {
      if (!user) return
      const n = name.trim()
      setUser({ ...user, name: n })
      void supabase.auth.updateUser({ data: { name: n } }).then(({ error }) => {
        if (error) toast(t('errGeneric'))
      })
    },

    deleteAccount: () => {
      void (async () => {
        const { error } = await supabase.rpc('delete_my_account')
        if (error) {
          toast(t('errGeneric'))
          return
        }
        await supabase.auth.signOut({ scope: 'local' })
      })()
    },

    addProject: (p) => {
      if (!user) return
      const id = uid()
      const ts = now()
      setProjects((s) => [...s, { id, userId: user.id, ...p, createdAt: ts, updatedAt: ts }])
      void run(supabase.from('projects').insert({ id, name: p.name, description: p.desc, color: p.color }))
    },

    updateProject: (id, patch) => {
      const ts = now()
      setProjects((s) => s.map((p) => (p.id === id ? { ...p, ...patch, updatedAt: ts } : p)))
      const { desc, ...rest } = patch
      void run(
        supabase
          .from('projects')
          .update({ ...rest, ...(desc === undefined ? {} : { description: desc }), updated_at: ts })
          .eq('id', id),
      )
    },

    deleteProject: (id) => {
      setProjects((s) => s.filter((p) => p.id !== id))
      setTasks((s) => s.filter((x) => x.projectId !== id))
      void run(supabase.from('projects').delete().eq('id', id))
      toast(t('toastDeleted'))
    },

    addTask: (x) => {
      if (!user) return
      const id = uid()
      const ts = now()
      const status = x.status ?? 0
      const priority = x.priority ?? 1
      const due = x.due ?? ''
      setTasks((s) => [
        ...s,
        {
          id,
          userId: user.id,
          projectId: x.projectId,
          title: x.title,
          status,
          priority,
          due,
          createdAt: ts,
          completedAt: status === 2 ? ts : undefined,
        },
      ])
      void run(
        supabase.from('tasks').insert({
          id,
          project_id: x.projectId || null,
          title: x.title,
          status,
          priority,
          due: due || null,
          completed_at: status === 2 ? ts : null,
        }),
      )
      toast(t('toastAdded'))
    },

    updateTask: (id, patch) => {
      const ts = now()
      const done = patch.status === undefined ? undefined : patch.status === 2
      setTasks((s) =>
        s.map((x) =>
          x.id !== id ? x : { ...x, ...patch, ...(done === undefined ? {} : { completedAt: done ? ts : undefined }) },
        ),
      )
      const { projectId, due, ...rest } = patch
      void run(
        supabase
          .from('tasks')
          .update({
            ...rest,
            ...(projectId === undefined ? {} : { project_id: projectId || null }),
            ...(due === undefined ? {} : { due: due || null }),
            ...(done === undefined ? {} : { completed_at: done ? ts : null }),
          })
          .eq('id', id),
      )
      if (done) toast(t('toastDone'))
    },

    deleteTask: (id) => {
      setTasks((s) => s.filter((x) => x.id !== id))
      void run(supabase.from('tasks').delete().eq('id', id))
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
          return { ...p, id, userId: user.id, createdAt: ts, updatedAt: ts }
        })
        const ks = d.tasks
          .filter((x) => !x.projectId || ids.has(x.projectId))
          .map((x) => ({ ...x, id: uid(), userId: user.id, projectId: x.projectId ? ids.get(x.projectId)! : '' }))
        setProjects((s) => [...s, ...ps])
        setTasks((s) => [...s, ...ks])
        void (async () => {
          if (ps.length) {
            await run(
              supabase
                .from('projects')
                .insert(ps.map((p) => ({ id: p.id, name: p.name, description: p.desc ?? '', color: p.color }))),
            )
          }
          if (ks.length) {
            await run(
              supabase.from('tasks').insert(
                ks.map((x) => ({
                  id: x.id,
                  project_id: x.projectId,
                  title: x.title,
                  status: x.status,
                  priority: x.priority,
                  due: x.due || null,
                  completed_at: x.completedAt || null,
                })),
              ),
            )
          }
        })()
        return true
      } catch {
        return false
      }
    },
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}