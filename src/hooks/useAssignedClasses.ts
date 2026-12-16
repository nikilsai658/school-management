import { useEffect, useState } from 'react'
import { useAuth } from '../context/useAuth'
import { api } from '../lib/api'
import type { User } from '../types'

export function useAssignedClasses(): string[] {
  const { user } = useAuth()
  const id = user?.id
  const role = user?.role
  const [classNames, setClassNames] = useState<string[]>(() => user?.classNames ?? [])

  useEffect(() => {
    if (id === undefined || role !== 'teacher') return
    api.get<User>(`/users/${id}`).then((current) => setClassNames(current.classNames ?? []))
  }, [id, role])

  return classNames
}
