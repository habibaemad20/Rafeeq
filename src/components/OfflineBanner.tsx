import { WifiOff } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLang } from '../i18n/useLang'

export default function OfflineBanner() {
  const { t } = useLang()
  const [online, setOnline] = useState(navigator.onLine)

  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])

  if (online) return null
  return (
    <div
      role="status"
      className="fixed inset-x-0 top-0 z-50 flex items-center justify-center gap-2 border-b-2 border-slate bg-card px-4 py-2 text-sm font-bold"
    >
      <WifiOff size={16} /> {t('offline')}
    </div>
  )
}