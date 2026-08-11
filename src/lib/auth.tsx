import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import type { User } from '../types'
import { loadData, saveData } from './storage'

interface AuthContextType {
  user: User | null
  login: (username: string, password: string) => boolean
  logout: () => void
  isAdminSession: boolean
  enterAdmin: (password: string) => boolean
  exitAdmin: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isAdminSession, setIsAdminSession] = useState(false)

  useEffect(() => {
    const saved = sessionStorage.getItem('league-user')
    if (saved) {
      try {
        setUser(JSON.parse(saved))
      } catch { /* ignore */ }
    }
    if (sessionStorage.getItem('league-admin') === '1') {
      setIsAdminSession(true)
    }
  }, [])

  const login = (username: string, password: string): boolean => {
    const data = loadData()
    const found = data.users.find(
      u => u.username.toLowerCase() === username.toLowerCase() && u.password === password
    )
    if (found) {
      setUser(found)
      sessionStorage.setItem('league-user', JSON.stringify(found))
      return true
    }
    return false
  }

  const logout = () => {
    setUser(null)
    setIsAdminSession(false)
    sessionStorage.removeItem('league-user')
    sessionStorage.removeItem('league-admin')
  }

  const enterAdmin = (password: string): boolean => {
    if (password === 'baseball') {
      setIsAdminSession(true)
      sessionStorage.setItem('league-admin', '1')
      return true
    }
    return false
  }

  const exitAdmin = () => {
    setIsAdminSession(false)
    sessionStorage.removeItem('league-admin')
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, isAdminSession, enterAdmin, exitAdmin }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

// Helper to update the current user object after data changes
export function refreshUser(userId: string) {
  const data = loadData()
  const fresh = data.users.find(u => u.id === userId)
  if (fresh) {
    sessionStorage.setItem('league-user', JSON.stringify(fresh))
  }
}
