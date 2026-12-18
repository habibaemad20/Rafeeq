import { useState } from 'react'
import type { Key } from '../i18n/dictionaries'
import { useLang } from '../i18n/useLang'
import { CompanionBody } from './Companion'

const steps: { key: Key; x: number; y: number; at: number }[] = [
  { key: 'stepCreate', x: 60, y: 200, at: 0 },
  { key: 'stepOrganize', x: 260, y: 90, at: 0.28 },
  { key: 'stepDo', x: 480, y: 200, at: 0.62 },
  { key: 'stepDone', x: 700, y: 90, at: 0.96 },
]

export default function Journey() {
  const { t, lang } = useLang()
  const [reduce] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const X = (x: number) => (lang === 'ar' ? 800 - x : x)
  const d =
    `M${X(60)} 200 C${X(140)} 200 ${X(160)} 90 ${X(260)} 90 ` +
    `C${X(360)} 90 ${X(380)} 200 ${X(480)} 200 ` +
    `C${X(580)} 200 ${X(600)} 90 ${X(700)} 90`

  return (
    <svg viewBox="0 -40 800 340" className="w-full" role="img" aria-label={t('journeyTitle')}>
      <path d={d} fill="none" className="stroke-slate" strokeWidth="5" strokeLinecap="round" strokeDasharray="1 14" />

      {steps.map((s, i) => (
        <g key={s.key}>
          <circle cx={X(s.x)} cy={s.y} r="20" fill={i === 0 || reduce ? '#b8f2e6' : '#fffdf5'} className="stroke-slate" strokeWidth="4">
            {i > 0 && !reduce && (
              <animate
                attributeName="fill"
                calcMode="discrete"
                values="#fffdf5;#b8f2e6"
                keyTimes={`0;${s.at}`}
                dur="12s"
                repeatCount="indefinite"
              />
            )}
          </circle>
          <text x={X(s.x)} y={s.y + 6} textAnchor="middle" fontSize="18" fontWeight="700" fill="#343a48">{i + 1}</text>
          <text x={X(s.x)} y={s.y + 54} textAnchor="middle" fontSize="20" fontWeight="700" className="fill-ink">{t(s.key)}</text>
        </g>
      ))}

      {reduce ? (
        <g transform={`translate(${X(700)} 90)`}>
          <g transform="translate(-45 -110) scale(.45)"><CompanionBody mood="happy" /></g>
        </g>
      ) : (
        <g>
          <animateMotion
            dur="12s"
            repeatCount="indefinite"
            calcMode="linear"
            path={d}
            keyPoints="0;0;0.333;0.333;0.667;0.667;1;1"
            keyTimes="0;0.06;0.28;0.34;0.62;0.68;0.96;1"
          />
          <g transform="translate(-45 -110) scale(.45)"><CompanionBody mood="happy" /></g>
        </g>
      )}
    </svg>
  )
}