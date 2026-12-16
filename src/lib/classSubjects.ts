import type { ClassSubjectMap, Subject } from '../types'

export function mappedSubjectIds(className: string, mappings: ClassSubjectMap[]): number[] {
  return mappings.find((mapping) => mapping.className === className)?.subjectIds ?? []
}

export function subjectsForClass(className: string, subjects: Subject[], mappings: ClassSubjectMap[]): Subject[] {
  if (!className) return []

  const ids = mappedSubjectIds(className, mappings)
  return subjects.filter((subject) => ids.includes(Number(subject.id)))
}
