import { useState } from 'react'
import type { ReactNode } from 'react'
import { api } from '../lib/api'
import type { User } from '../types'
import { AuthContext } from './authStore'

function storedUser(): User | null {
  const raw = localStorage.getItem('sms_user')
  if (!raw) return null
  try {
    return JSON.parse(raw) as User
  } catch {
    localStorage.removeItem('sms_user')
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => storedUser())

  const login = async (username: string, password: string) => {
    const users = await api.get<User[]>(
      `/users?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`,
    )
    if (users.length === 0) return null
    const u = users[0]
    setUser(u)
    localStorage.setItem('sms_user', JSON.stringify(u))
    return u
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('sms_user')
  }

  return <AuthContext.Provider value={{ user, login, logout, loading: false }}>{children}</AuthContext.Provider>
}
