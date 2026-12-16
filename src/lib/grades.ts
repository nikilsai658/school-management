import type { Mark } from '../types'

export function scorePercent(mark: Mark): number {
  if (!mark.totalMarks) return 0
  return Math.round((mark.marksObtained / mark.totalMarks) * 100)
}

export function gradeFor(percent: number): string {
  if (percent >= 90) return 'A+'
  if (percent >= 80) return 'A'
  if (percent >= 70) return 'B'
  if (percent >= 60) return 'C'
  if (percent >= 50) return 'D'
  return 'F'
}

export function gradeClass(grade: string): string {
  return `grade grade-${grade.replace('+', 'p')}`
}
