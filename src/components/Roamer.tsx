import { useCallback, useEffect, useRef, useState } from 'react'
import { useApp } from '../contexts/app'
import type { Key } from '../i18n/dictionaries'
import { useLang } from '../i18n/useLang'
import { getRoam } from '../lib/prefs'
import { isOverdue } from '../lib/utils'
import { CompanionBody } from './Companion'
import type { Mood } from './Companion'

const SIZE = 84
const SPEED = 70
const tips: Key[] = ['tip1', 'tip2', 'tip3']
const maxX = () => Math.max(8, window.innerWidth - SIZE - 8)

export default function Roamer() {
  const { t, lang } = useLang()
  const { tasks } = useApp()
  const tRef = useRef(t)
  const [enabled, setEnabled] = useState(getRoam)
  const [wide, setWide] = useState(() => window.matchMedia('(min-width: 640px)').matches)
  const [reduce] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [x, setX] = useState(maxX)
  const [dur, setDur] = useState(0)
  const [walking, setWalking] = useState(false)
  const [dir, setDir] = useState(1)
  const [bubble, setBubble] = useState('')
  const [cheer, setCheer] = useState(false)
  const [jump, setJump] = useState(false)
  const pos = useRef(x)
  const timers = useRef<number[]>([])
  const active = enabled && wide

  useEffect(() => {
    tRef.current = t
  })

  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.current = timers.current.filter((i) => i !== id)
      fn()
    }, ms)
    timers.current.push(id)
  }, [])

  useEffect(() => {
    const ids = timers
    return () => ids.current.forEach((i) => window.clearTimeout(i))
  }, [])

  const walkTo = useCallback(
    (target: number) => {
      const to = Math.min(maxX(), Math.max(8, target))
      const dist = Math.abs(to - pos.current)
      if (dist < 8) return
      const secs = dist / SPEED
      setDir(to > pos.current ? 1 : -1)
      setDur(secs)
      setWalking(true)
      setX(to)
      pos.current = to
      later(() => setWalking(false), secs * 1000)
    },
    [later],
  )

  useEffect(() => {
    const onPrefs = () => setEnabled(getRoam())
    const mq = window.matchMedia('(min-width: 640px)')
    const onMq = () => setWide(mq.matches)
    const onResize = () => {
      const m = maxX()
      if (pos.current > m) {
        pos.current = m
        setDur(0)
        setX(m)
      }
    }
    window.addEventListener('rafeeq-prefs', onPrefs)
    window.addEventListener('resize', onResize)
    mq.addEventListener('change', onMq)
    return () => {
      window.removeEventListener('rafeeq-prefs', onPrefs)
      window.removeEventListener('resize', onResize)
      mq.removeEventListener('change', onMq)
    }
  }, [])

  useEffect(() => {
    if (!active || reduce) return
    let id = 0
    const loop = () => {
      walkTo(Math.random() * window.innerWidth)
      id = window.setTimeout(loop, 7000 + Math.random() * 7000)
    }
    id = window.setTimeout(loop, 2500)
    return () => window.clearTimeout(id)
  }, [active, reduce, walkTo])

  useEffect(() => {
    if (!active) return
    let n = 0
    const id = window.setInterval(() => {
      setBubble(tRef.current(tips[n++ % tips.length]))
      later(() => setBubble(''), 6000)
    }, 40000)
    return () => window.clearInterval(id)
  }, [active, later])

  useEffect(() => {
    if (!active) return
    const onCheer = (e: Event) => {
      const { x: cx, text } = (e as CustomEvent<{ x: number; text?: string }>).detail
      if (!reduce) walkTo(cx - SIZE / 2)
      setCheer(true)
      setBubble(text ?? tRef.current('toastDone'))
      later(() => {
        setCheer(false)
        setBubble('')
      }, 4000)
    }
    window.addEventListener('rafeeq-cheer', onCheer)
    return () => window.removeEventListener('rafeeq-cheer', onCheer)
  }, [active, reduce, walkTo, later])

  function poke() {
    setJump(true)
    later(() => setJump(false), 800)
  }

  if (!active) return null

  const mood: Mood = cheer ? 'happy' : tasks.some(isOverdue) ? 'worried' : 'idle'
  const edge = x < 90 ? 'left-0' : x > maxX() - 90 ? 'right-0' : 'left-1/2 -translate-x-1/2'

  return (
    <div
      aria-hidden="true"
      dir="ltr"
      className="pointer-events-none fixed bottom-3 left-0 z-30"
      style={{ width: SIZE, transform: `translateX(${x}px)`, transition: `transform ${dur}s linear` }}
    >
      {bubble && (
        <div
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          className={`animate-pop absolute bottom-full mb-1 w-44 rounded-2xl border-2 border-slate bg-card px-3 py-2 text-center text-xs font-semibold shadow-[3px_3px_0_var(--color-sky)] ${edge}`}
        >
          {bubble}
        </div>
      )}
      <div style={{ transform: `scaleX(${dir})` }}>
        <svg
          viewBox="-10 -20 220 250"
          className={`pointer-events-auto w-full cursor-pointer overflow-visible ${walking ? 'roam-walk' : ''}`}
          onClick={poke}
        >
          <CompanionBody mood={mood} jump={jump} />
        </svg>
      </div>
    </div>
  )
}