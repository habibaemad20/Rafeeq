import { Pause, Play, RotateCcw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLang } from '../i18n/useLang'
import { getFocus } from '../lib/prefs'
const C = 2 * Math.PI * 52

export default function FocusTimer() {
  const { t } = useLang()
  const [TOTAL] = useState(() => getFocus() * 60)
  const [left, setLeft] = useState(TOTAL)
  const [run, setRun] = useState(false)
  const active = run && left > 0

  useEffect(() => {
    if (!active) return
    const id = setTimeout(() => setLeft((l) => l - 1), 1000)
    return () => clearTimeout(id)
  }, [active, left])

  const mm = String(Math.floor(left / 60)).padStart(2, '0')
  const ss = String(left % 60).padStart(2, '0')

  return (
    <section className="card flex flex-col items-center justify-center text-center">
      <p className="mb-2 font-bold">{t('focus')}</p>
      <div className="relative size-32">
        <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden="true">
          <circle cx="60" cy="60" r="52" fill="none" stroke="#e6dcbd" strokeWidth="10" />
          <circle
            cx="60" cy="60" r="52" fill="none" stroke="#ffa69e" strokeWidth="10" strokeLinecap="round"
            strokeDasharray={C} strokeDashoffset={C * (1 - left / TOTAL)}
            style={{ transition: 'stroke-dashoffset 1s linear' }}
          />
        </svg>
        <span className="absolute inset-0 grid place-items-center text-2xl font-bold tabular-nums" dir="ltr" role="timer">
          {mm}:{ss}
        </span>
      </div>
      <div className="mt-3 flex gap-2">
        <button className="btn inline-flex items-center gap-1 px-4!" onClick={() => setRun(!active)}>
          {active ? <Pause size={18} /> : <Play size={18} />} {active ? t('focusPause') : t('focusStart')}
        </button>
        <button className="btn btn-ghost px-3!" aria-label={t('focusReset')} onClick={() => { setRun(false); setLeft(TOTAL) }}>
          <RotateCcw size={18} />
        </button>
      </div>
    </section>
  )
}