import { Navigate } from 'react-router-dom'
import { useAuth, accueilParRole } from './AuthContext'

export default function ProtectedRoute({ role, children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (role && user.role !== role) return <Navigate to={accueilParRole(user.role)} replace />
  return children
}
