import { createContext, useContext, useState } from 'react'
import api from './api'

const AuthContext = createContext(null)

const lireUser = () => {
  try { return JSON.parse(localStorage.getItem('user')) } catch { return null }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(lireUser)

  const enregistrerSession = ({ token, user }) => {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))
    setUser(user)
    return user
  }

  const login = async (email, motDePasse) => {
    const { data } = await api.post('/auth/login', { email, motDePasse })
    return enregistrerSession(data)
  }

  const register = async (champs) => {
    const { data } = await api.post('/auth/register', champs)
    return enregistrerSession(data)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)

export const accueilParRole = (role) =>
  ({ admin: '/admin', parent: '/parent', chauffeur: '/chauffeur' }[role] || '/login')
