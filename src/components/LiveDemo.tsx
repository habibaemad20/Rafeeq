import { Check } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Key } from '../i18n/dictionaries'
import { useLang } from '../i18n/useLang'
import { burstFrom } from '../lib/confetti'
import Companion from './Companion'

const items: Key[] = ['demoT1', 'demoT2', 'demoT3']

export default function LiveDemo() {
  const { t } = useLang()
  const [done, setDone] = useState([false, false, false])
  const n = done.filter(Boolean).length
  const all = n === items.length

  function toggle(i: number, el: Element) {
    if (!done[i]) burstFrom(el)
    setDone(done.map((d, k) => (k === i ? !d : d)))
  }

  return (
    <div className="card grid items-center gap-6 md:grid-cols-[1fr_260px]">
      <div>
        <h3 className="text-2xl font-bold">{t('demoTitle')}</h3>
        <p className="text-slate">{t('demoSub')}</p>
        <ul className="mt-4 space-y-2">
          {items.map((k, i) => (
            <li key={k}>
              <button
                onClick={(e) => toggle(i, e.currentTarget)}
                aria-pressed={done[i]}
                className={`flex w-full items-center gap-3 rounded-2xl border-2 border-slate p-3 text-start font-semibold transition ${done[i] ? 'bg-mint' : 'bg-card hover:bg-sky/30'}`}
              >
                <span className="grid size-7 shrink-0 place-items-center rounded-full border-2 border-slate bg-card text-ink">
                  {done[i] && <Check size={16} />}
                </span>
                <span className={done[i] ? 'line-through opacity-70' : ''}>{t(k)}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-center gap-3">
          <div className="h-3 flex-1 overflow-hidden rounded-full border-2 border-slate bg-card">
            <div className="h-full bg-coral transition-all duration-500" style={{ width: `${(n / items.length) * 100}%` }} />
          </div>
          <b dir="ltr">{n}/{items.length}</b>
        </div>
      </div>

      <div className="flex flex-col items-center">
        <p className="mb-3 rounded-2xl border-2 border-slate bg-card px-4 py-2 text-center text-sm font-semibold" role="status">
          {all ? t('demoAll') : t('demoHint')}
        </p>
        <Companion mood={n > 0 ? 'happy' : 'idle'} className="w-40" />
        {all && <Link to="/signup" className="btn mt-4">{t('start')}</Link>}
      </div>
    </div>
  )
}