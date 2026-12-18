import { createContext, useContext } from 'react'
import type { Key } from '../i18n/dictionaries'
import type { Priority, Project, Status, Task, User } from '../types'

export interface AppCtx {
  user: User | null
  projects: Project[]
  tasks: Task[]
    loading: boolean
  signup: (name: string, email: string, password: string) => Promise<Key | null>
  login: (email: string, password: string) => Promise<Key | null>
  logout: () => void
  addProject: (p: { name: string; desc: string; color: string }) => void
  updateProject: (id: string, patch: Partial<Pick<Project, 'name' | 'desc' | 'color'>>) => void
  deleteProject: (id: string) => void
  addTask: (t: { projectId: string; title: string; status?: Status; priority?: Priority; due?: string }) => void
  updateTask: (id: string, patch: Partial<Pick<Task, 'title' | 'status' | 'priority' | 'due' | 'projectId'>>) => void
  deleteTask: (id: string) => void
  updateUser: (name: string) => void
  deleteAccount: () => void
    importData: (raw: string) => boolean
}

export const AppContext = createContext<AppCtx | null>(null)

export function useApp(): AppCtx {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}