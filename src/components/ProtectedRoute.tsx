import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useApp } from '../contexts/app'

export default function ProtectedRoute() {
  const { user } = useApp()
  const loc = useLocation()
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname }} />
  return <Outlet />
}