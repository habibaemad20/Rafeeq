import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useApp } from '../contexts/app'
import Companion from './Companion'

export default function ProtectedRoute() {
  const { user, loading } = useApp()
  const loc = useLocation()

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center">
        <Companion interactive={false} mood="happy" className="w-32" />
      </div>
    )
  }
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname }} />
  return <Outlet />
}