import type { Project, Task, User } from '../types'

export interface DB {
  users: User[]
  projects: Project[]
  tasks: Task[]
  session: string | null
}

const KEY = 'rafeeq-db'
const empty: DB = { users: [], projects: [], tasks: [], session: null }

export function load(): DB {
  try {
    return { ...empty, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    return { ...empty }
  }
}

export function save(db: DB): void {
  localStorage.setItem(KEY, JSON.stringify(db))
}

export async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}