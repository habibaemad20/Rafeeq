import { Check } from 'lucide-react'
import { useCallback, useState } from 'react'
import type { ReactNode } from 'react'
import { ToastContext } from './toast'

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<{ id: number; text: string }[]>([])

  const toast = useCallback((text: string) => {
    const id = Date.now() + Math.random()
    setItems((s) => [...s.slice(-2), { id, text }])
    setTimeout(() => setItems((s) => s.filter((x) => x.id !== id)), 3000)
  }, [])

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4" role="status" aria-live="polite">
        {items.map((x) => (
          <div key={x.id} className="card animate-pop flex items-center gap-2 py-2 shadow-[4px_4px_0_var(--color-mint)]!">
            <Check size={18} /> <span className="font-semibold">{x.text}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}