import { createContext } from 'react'
import type { User } from '../types'

export interface AuthContextValue {
  user: User | null
  login: (username: string, password: string) => Promise<User | null>
  logout: () => void
  loading: boolean
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)
