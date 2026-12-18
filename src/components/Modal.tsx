import { X } from 'lucide-react'
import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { useLang } from '../i18n/useLang'

export default function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const { t } = useLang()

  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="card animate-pop max-h-[90vh] w-full max-w-md overflow-y-auto" role="dialog" aria-modal="true" aria-label={title}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-bold">{title}</h2>
          <button onClick={onClose} aria-label={t('close')} className="rounded-lg p-1 hover:bg-sky/50">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}