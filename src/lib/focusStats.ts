const KEY = 'rafeeq-focus-stats'
export const MIN_STREAK_MINUTES = 5

interface Day {
  sessions: number
  minutes: number
}
interface Stored {
  log: Record<string, Day>
  best: number
}
export interface FocusSummary {
  streak: number
  best: number
  todaySessions: number
  todayMinutes: number
  week: boolean[]
}

const pad = (n: number) => String(n).padStart(2, '0')
export const localDay = (d: Date = new Date()): string =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

function read(): Stored {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Stored>
    return { log: raw.log ?? {}, best: raw.best ?? 0 }
  } catch {
    return { log: {}, best: 0 }
  }
}

function streakOf(log: Record<string, Day>): number {
  const d = new Date()
  if (!log[localDay(d)]?.sessions) d.setDate(d.getDate() - 1)
  let n = 0
  while (log[localDay(d)]?.sessions) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}

export function getSummary(): FocusSummary {
  const s = read()
  const streak = streakOf(s.log)
  const today = s.log[localDay()]
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    return !!s.log[localDay(d)]?.sessions
  })
  return {
    streak,
    best: Math.max(s.best, streak),
    todaySessions: today?.sessions ?? 0,
    todayMinutes: today?.minutes ?? 0,
    week,
  }
}

export function recordSession(minutes: number): FocusSummary & { newDay: boolean } {
  const s = read()
  const key = localDay()
  const before = s.log[key]
  s.log[key] = {
    sessions: (before?.sessions ?? 0) + 1,
    minutes: (before?.minutes ?? 0) + minutes,
  }
  s.best = Math.max(s.best, streakOf(s.log))
  localStorage.setItem(KEY, JSON.stringify(s))
  return { ...getSummary(), newDay: !before?.sessions }
}