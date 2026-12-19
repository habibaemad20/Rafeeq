import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import Roamer from '../components/Roamer'
import Sidebar from '../components/Sidebar'
import Topbar from '../components/Topbar'

export default function AppLayout() {
  const [drawer, setDrawer] = useState(false)
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('rafeeq-sb') === '1')

  useEffect(() => localStorage.setItem('rafeeq-sb', collapsed ? '1' : '0'), [collapsed])
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && setDrawer(false)
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [])

  return (
    <div className="min-h-dvh lg:flex">
      <Sidebar open={drawer} collapsed={collapsed} onClose={() => setDrawer(false)} />
      <div className="min-w-0 flex-1">
        <Topbar onMenu={() => setDrawer(true)} onToggle={() => setCollapsed((c) => !c)} />
        <main className="mx-auto max-w-6xl px-4 pb-16 pt-5 sm:px-6">
          <Outlet />
        </main>
      </div>
      <Roamer />
    </div>
  )
}