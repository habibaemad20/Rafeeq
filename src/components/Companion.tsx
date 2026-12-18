import { useEffect, useId, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, SVGProps } from 'react'

export type Mood = 'idle' | 'happy' | 'worried'

const INK = '#2b3040'

export function CompanionBody({ mood = 'idle', jump = false }: { mood?: Mood; jump?: boolean }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const root = useRef<SVGGElement>(null)
  const left = useRef<SVGGElement>(null)
  const right = useRef<SVGGElement>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const move = (e: PointerEvent) => {
      const el = root.current
      if (!el) return
      const b = el.getBoundingClientRect()
      const dx = e.clientX - (b.left + b.width / 2)
      const dy = e.clientY - (b.top + b.height / 2)
      const d = Math.hypot(dx, dy) || 1
      const k = Math.min(4.5, d / 30)
      const tr = `translate(${(dx / d) * k}px, ${(dy / d) * k}px)`
      if (left.current) left.current.style.transform = tr
      if (right.current) right.current.style.transform = tr
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [])

  const happy = mood === 'happy' || jump
  const worried = mood === 'worried' && !jump
  const wave = happy ? 'wave' : ''

  return (
    <g ref={root}>
      <defs>
        <linearGradient id={`${uid}b`} x1="0.2" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="#d6f8f0" />
          <stop offset="1" stopColor="#8fdccd" />
        </linearGradient>
      </defs>

      <ellipse className="cp-shadow" cx="100" cy="212" rx="44" ry="7" fill="#000" opacity=".13" />

      <g className={jump ? 'cp-jump' : ''}>
        <g className="cp-bob">
          <ellipse className={`cp-arm-l ${wave}`} cx="30" cy="140" rx="11" ry="22" fill="#74cdbb" />
          <ellipse className={`cp-arm-r ${wave}`} cx="170" cy="140" rx="11" ry="22" fill="#74cdbb" />

          <g className="cp-sprout">
            <path d="M100 44V28" stroke="#5fb8a5" strokeWidth="4" strokeLinecap="round" />
            <path d="M100 32C90 14 72 16 69 25C76 37 92 37 100 32Z" fill="#5fc4b0" />
            <path d="M100 32C110 14 128 16 131 25C124 37 108 37 100 32Z" fill="#ffa69e" />
          </g>

          <path
            d="M100 40C148 40 172 80 172 124C172 168 144 196 100 196C56 196 28 168 28 124C28 80 52 40 100 40Z"
            fill={`url(#${uid}b)`}
          />
          <path d="M50 98C54 74 72 58 92 54" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".55" />
          <ellipse cx="100" cy="160" rx="34" ry="26" fill="#eefcf9" opacity=".75" />

          <path d="M92 150C86 154 86 168 92 172" fill="none" stroke="#4f9d8e" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M108 150C114 154 114 168 108 172" fill="none" stroke="#4f9d8e" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="100" cy="161" r="3.6" fill="#ffa69e" />

          {worried && (
            <>
              <path d="M66 90L92 83" stroke={INK} strokeWidth="4" strokeLinecap="round" />
              <path d="M108 83L134 90" stroke={INK} strokeWidth="4" strokeLinecap="round" />
            </>
          )}

          {happy ? (
            <>
              <path d="M69 112Q80 97 91 112" fill="none" stroke={INK} strokeWidth="5.5" strokeLinecap="round" />
              <path d="M109 112Q120 97 131 112" fill="none" stroke={INK} strokeWidth="5.5" strokeLinecap="round" />
            </>
          ) : (
            <g className="cp-blink">
              <g ref={left}>
                <ellipse cx="80" cy="108" rx="7.5" ry="10" fill={INK} />
                <circle cx="82.6" cy="104" r="2.6" fill="#fff" />
              </g>
              <g ref={right}>
                <ellipse cx="120" cy="108" rx="7.5" ry="10" fill={INK} />
                <circle cx="122.6" cy="104" r="2.6" fill="#fff" />
              </g>
            </g>
          )}

          <ellipse cx="58" cy="128" rx="9" ry="6" fill="#ffa69e" opacity={happy ? 0.75 : 0.5} />
          <ellipse cx="142" cy="128" rx="9" ry="6" fill="#ffa69e" opacity={happy ? 0.75 : 0.5} />

          {happy ? (
            <>
              <path d="M88 126Q100 148 112 126Z" fill={INK} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
              <ellipse cx="100" cy="137" rx="6" ry="3.5" fill="#ff8f86" />
            </>
          ) : worried ? (
            <path d="M92 134Q100 126 108 134" fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
          ) : (
            <path d="M91 128Q100 136 109 128" fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
          )}

          {worried && (
            <path className="cp-drop" d="M150 62C156 72 160 76 150 82C140 76 144 72 150 62Z" fill="#aed9e0" />
          )}
        </g>
      </g>
    </g>
  )
}

interface Props {
  mood?: Mood
  className?: string
  interactive?: boolean
}

export default function Companion({ mood = 'idle', className = '', interactive = true }: Props) {
  const [jump, setJump] = useState(false)
  const [spark, setSpark] = useState(0)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  function poke() {
    setJump(true)
    setSpark((s) => s + 1)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setJump(false), 800)
  }

  const attrs: SVGProps<SVGSVGElement> = interactive
    ? {
        role: 'button',
        tabIndex: 0,
        'aria-label': 'Rafeeq',
        style: { cursor: 'pointer' },
        onClick: poke,
        onKeyDown: (e: KeyboardEvent<SVGSVGElement>) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            poke()
          }
        },
      }
    : { role: 'img', 'aria-label': 'Rafeeq' }

  return (
    <svg viewBox="-10 -20 220 250" className={`${className} overflow-visible`} {...attrs}>
      <CompanionBody mood={mood} jump={jump} />
      {spark > 0 && (
        <g key={spark} aria-hidden="true">
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i / 6) * Math.PI * 2
            const style = { '--dx': `${Math.cos(a) * 80}px`, '--dy': `${Math.sin(a) * 70 - 20}px` } as CSSProperties
            return (
              <path
                key={i}
                className="cp-spark"
                style={style}
                d="M100 46l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"
                fill={['#b8f2e6', '#ffd966', '#ffa69e'][i % 3]}
              />
            )
          })}
        </g>
      )}
    </svg>
  )
}