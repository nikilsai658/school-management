import { useEffect, useState } from 'react'
import { useAuth } from '../context/useAuth'
import { api } from '../lib/api'
import type { User } from '../types'

export function useAssignedSubjects(): number[] {
  const { user } = useAuth()
  const id = user?.id
  const role = user?.role
  const [subjectIds, setSubjectIds] = useState<number[]>(() => user?.subjectIds ?? [])

  useEffect(() => {
    if (id === undefined || role !== 'teacher') return
    api.get<User>(`/users/${id}`).then((current) => setSubjectIds(current.subjectIds ?? []))
  }, [id, role])

  return subjectIds
}
