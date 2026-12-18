import type { Task } from '../types'

export const uid = (): string => crypto.randomUUID()
export const todayISO = () => new Date().toISOString().slice(0, 10)
import type { Lang } from '../i18n/dictionaries'
export function addDays(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return d.toISOString().slice(0, 10)
}

export const isOverdue = (t: Task) => !!t.due && t.due < todayISO() && t.status !== 2

export const LOCALES = { ar: 'ar-EG', en: 'en-GB', fr: 'fr-FR', es: 'es-ES' } as const

export function formatDate(iso: string, lang: Lang): string {
  if (!iso) return '—'
  return new Intl.DateTimeFormat(LOCALES[lang], { day: 'numeric', month: 'short' }).format(new Date(iso + 'T00:00'))
}
export function passwordStrength(p: string): number {
  let s = 0
  if (p.length >= 8) s++
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++
  if (/\d/.test(p)) s++
  if (/[^\w]/.test(p)) s++
  return s
}

function score(t: Task): number {
  let s = t.priority * 10
  if (isOverdue(t)) s += 100
  if (t.status === 1) s += 15
  if (t.due) {
    const days = (new Date(t.due).getTime() - Date.now()) / 864e5
    s += Math.max(0, 14 - days)
  }
  return s
}

export function pickNextStep(tasks: Task[]): Task | undefined {
  return tasks.filter((t) => t.status !== 2).sort((a, b) => score(b) - score(a))[0]
}