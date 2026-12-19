import { Flame, Pause, Play, RotateCcw, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useToast } from '../contexts/toast'
import { useLang } from '../i18n/useLang'
import { burstFrom } from '../lib/confetti'
import { MIN_STREAK_MINUTES, getSummary, recordSession } from '../lib/focusStats'
import { MAX_FOCUS_SECONDS, getFocusSeconds, getSound, setFocusSeconds, setSound } from '../lib/prefs'

const C = 2 * Math.PI * 52
const RUN = 'rafeeq-focus-run'
const PRESETS = [15, 25, 45, 60, 90]
const MILESTONES = [3, 7, 14, 30, 60, 100]

interface Run {
  total: number
  left: number
  endAt: number | null
}

function loadRun() {
  try {
    const r = JSON.parse(localStorage.getItem(RUN) ?? 'null') as Run | null
    if (!r || !(r.total >= 60)) return null
    if (r.endAt) {
      const rem = Math.ceil((r.endAt - Date.now()) / 1000)
      if (rem <= 0) return { total: r.total, left: r.total, running: false, expired: true, endAt: 0 }
      return { total: r.total, left: rem, running: true, expired: false, endAt: r.endAt }
    }
    return { total: r.total, left: Math.min(r.total, Math.max(1, r.left)), running: false, expired: false, endAt: 0 }
  } catch {
    return null
  }
}

function fmt(s: number): string {
  const h = Math.floor(s / 3600)
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0')
  const x = String(s % 60).padStart(2, '0')
  return h > 0 ? `${h}:${m}:${x}` : `${m}:${x}`
}

function beep(): void {
  try {
    const ctx = new AudioContext()
    ;[0, 0.28, 0.56].forEach((delay, i) => {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      const t0 = ctx.currentTime + delay
      o.frequency.value = 660 + i * 110
      g.gain.setValueAtTime(0.0001, t0)
      g.gain.exponentialRampToValueAtTime(0.2, t0 + 0.03)
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24)
      o.connect(g).connect(ctx.destination)
      o.start(t0)
      o.stop(t0 + 0.26)
    })
    window.setTimeout(() => void ctx.close(), 1400)
  } catch {
    return
  }
}

export default function FocusTimer() {
  const { t } = useLang()
  const toast = useToast()
  const [init] = useState(loadRun)
  const [total, setTotal] = useState(() => init?.total ?? getFocusSeconds())
  const [left, setLeft] = useState(() => init?.left ?? total)
  const [running, setRunning] = useState(init?.running ?? false)
  const [editing, setEditing] = useState(false)
  const [h, setH] = useState(() => String(Math.floor(total / 3600)))
  const [m, setM] = useState(() => String(Math.floor((total % 3600) / 60)))
  const [soundOn, setSoundOn] = useState(getSound)
  const [stats, setStats] = useState(getSummary)
  const [note, setNote] = useState('')
  const endAt = useRef(init?.endAt ?? 0)
  const ring = useRef<HTMLDivElement>(null)
  const handled = useRef(false)
  const baseTitle = useRef('')
  const finishRef = useRef<() => void>(() => {})

  function finish() {
    endAt.current = 0
    const mins = Math.round(total / 60)
    setRunning(false)
    setLeft(total)
    if (soundOn) beep()
    let msg = t('focusWin')
    if (mins >= MIN_STREAK_MINUTES) {
      const r = recordSession(mins)
      if (r.newDay) {
        msg = MILESTONES.includes(r.streak)
          ? t('focusMilestone').replace('{n}', String(r.streak))
          : r.streak === 1
            ? t('focusWinFirst')
            : t('focusWinStreak').replace('{n}', String(r.streak))
      }
    }
    setStats(getSummary())
    setNote(msg)
    toast(msg)
    if (ring.current) burstFrom(ring.current, msg)
  }

  useEffect(() => {
    finishRef.current = finish
  })

  useEffect(() => {
    if (init?.expired && !handled.current) {
      handled.current = true
      finishRef.current()
    }
  }, [init])

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      if (!endAt.current) return
      const rem = Math.max(0, Math.ceil((endAt.current - Date.now()) / 1000))
      setLeft(rem)
      if (rem === 0) finishRef.current()
    }, 250)
    return () => window.clearInterval(id)
  }, [running])

  useEffect(() => {
    if (!running && left === total) localStorage.removeItem(RUN)
    else localStorage.setItem(RUN, JSON.stringify({ total, left, endAt: running ? endAt.current : null }))
  }, [running, left, total])

  useEffect(() => {
    if (!running) return
    baseTitle.current = document.title
    return () => {
      document.title = baseTitle.current
    }
  }, [running])

  useEffect(() => {
    if (running) document.title = `${fmt(left)} · ${t('brand')}`
  }, [running, left, t])

  function start() {
    if (left <= 0) return
    endAt.current = Date.now() + left * 1000
    setNote('')
    setEditing(false)
    setRunning(true)
  }

  function pause() {
    setLeft(Math.max(1, Math.ceil((endAt.current - Date.now()) / 1000)))
    setRunning(false)
  }

  function reset() {
    endAt.current = 0
    setRunning(false)
    setLeft(total)
    setNote('')
  }

  function applySeconds(sec: number) {
    const s = Math.min(MAX_FOCUS_SECONDS, Math.max(60, Math.round(sec)))
    setTotal(s)
    setLeft(s)
    setFocusSeconds(s)
    setH(String(Math.floor(s / 3600)))
    setM(String(Math.floor((s % 3600) / 60)))
  }

  function applyCustom(e: FormEvent) {
    e.preventDefault()
    applySeconds((parseInt(h, 10) || 0) * 3600 + (parseInt(m, 10) || 0) * 60)
  }

  function toggleSound() {
    setSound(!soundOn)
    setSoundOn(!soundOn)
  }

  const idle = !running && left === total
  const message =
    note ||
    (stats.streak === 0
      ? t('focusMsgNone')
      : stats.todaySessions > 0
        ? t('focusMsgDone')
        : t('focusMsgKeep').replace('{n}', String(stats.streak)))

  return (
    <section className="card flex min-w-0 flex-col items-center text-center">
      <p className="mb-2 font-bold">{t('focus')}</p>

      <div ref={ring} className="relative size-32">
        <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden="true">
          <circle cx="60" cy="60" r="52" fill="none" stroke="var(--color-line)" strokeWidth="10" />
          <circle
            cx="60"
            cy="60"
            r="52"
            fill="none"
            stroke="var(--color-coral)"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - left / total)}
            style={{ transition: 'stroke-dashoffset 0.4s linear' }}
          />
        </svg>
        <span
          className={`absolute inset-0 grid place-items-center font-bold tabular-nums ${left >= 3600 ? 'text-xl' : 'text-2xl'}`}
          dir="ltr"
          role="timer"
        >
          {fmt(left)}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        <button className="btn inline-flex items-center gap-1 px-4!" onClick={running ? pause : start}>
          {running ? <Pause size={18} /> : <Play size={18} />} {running ? t('focusPause') : t('focusStart')}
        </button>
        <button className="btn btn-ghost px-3!" aria-label={t('focusReset')} onClick={reset}>
          <RotateCcw size={18} />
        </button>
        <button
          className="btn btn-ghost px-3!"
          aria-label={t('focusSound')}
          aria-pressed={soundOn}
          title={t('focusSound')}
          onClick={toggleSound}
        >
          {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
      </div>

      {idle && (
        <button
          className="mt-3 inline-flex items-center gap-1 text-sm font-bold underline"
          aria-expanded={editing}
          onClick={() => setEditing(!editing)}
        >
          <SlidersHorizontal size={16} /> {t('focusSetTime')}
        </button>
      )}

      {idle && editing && (
        <div className="mt-3 w-full rounded-2xl border-2 border-slate p-3 text-start">
          <div className="flex flex-wrap justify-center gap-1.5">
            {PRESETS.map((n) => (
              <button
                key={n}
                aria-pressed={total === n * 60}
                className={`chip cursor-pointer ${total === n * 60 ? 'bg-mint!' : ''}`}
                onClick={() => applySeconds(n * 60)}
              >
                {t('minutesN').replace('{n}', String(n))}
              </button>
            ))}
          </div>
          <form onSubmit={applyCustom} className="mt-3 flex flex-wrap items-end justify-center gap-2">
            <label className="text-xs font-semibold">
              {t('focusHours')}
              <input
                type="number"
                min={0}
                max={12}
                inputMode="numeric"
                className="field mt-1 w-20 text-center"
                value={h}
                onChange={(e) => setH(e.target.value)}
              />
            </label>
            <label className="text-xs font-semibold">
              {t('focusMinutes')}
              <input
                type="number"
                min={0}
                max={59}
                inputMode="numeric"
                className="field mt-1 w-20 text-center"
                value={m}
                onChange={(e) => setM(e.target.value)}
              />
            </label>
            <button className="btn px-4!">{t('focusApply')}</button>
          </form>
          {total / 60 < MIN_STREAK_MINUTES && (
            <p className="mt-2 text-xs text-slate">{t('focusTooShort').replace('{n}', String(MIN_STREAK_MINUTES))}</p>
          )}
        </div>
      )}

      <div className="mt-4 w-full rounded-2xl border-2 border-slate bg-sun/60 px-3 py-2 text-start text-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 font-bold">
            <Flame size={18} /> {stats.streak} {t('focusStreak')}
          </span>
          <span className="shrink-0 text-xs">{t('focusBest').replace('{n}', String(stats.best))}</span>
        </div>
        <div className="mt-1.5 flex gap-1.5" aria-hidden="true">
          {stats.week.map((on, i) => (
            <span
              key={i}
              className={`size-3.5 rounded-full border-2 border-slate ${on ? 'bg-mint' : 'bg-card'} ${i === 6 ? 'ring-2 ring-slate ring-offset-1' : ''}`}
            />
          ))}
        </div>
        <p className="mt-1.5 text-xs">
          {t('focusToday').replace('{s}', String(stats.todaySessions)).replace('{m}', String(stats.todayMinutes))}
        </p>
      </div>

      <p role="status" className="mt-3 rounded-xl bg-mint/50 px-3 py-2 text-sm font-semibold">
        {message}
      </p>
    </section>
  )
}