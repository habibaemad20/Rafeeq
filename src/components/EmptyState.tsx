import type { ReactNode } from 'react'
import Companion from './Companion'

export default function EmptyState({ text, action }: { text: string; action?: ReactNode }) {
  return (
    <div className="grid place-items-center rounded-2xl border-2 border-dashed border-slate/50 px-6 py-12 text-center">
      <Companion mood="happy" className="w-28" />
      <p className="mt-4 max-w-xs font-bold">{text}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}