export type Role = 'admin' | 'teacher' | 'student'

export type EntityId = string | number

export interface User {
  id: EntityId
  username: string
  password: string
  role: Role
  name: string
  email?: string
  studentId?: number
  subjectIds?: number[]
  classNames?: string[]
}

export interface Student {
  id: EntityId
  name: string
  email: string
  className: string
  rollNo: string
  dob: string
  phone: string
  guardian: string
}

export interface Subject {
  id: EntityId
  name: string
}

export interface SchoolClass {
  id: EntityId
  name: string
  section?: string
}

export interface ClassSubjectMap {
  id: EntityId
  className: string
  subjectIds: number[]
}

export type AttendanceStatus = 'Present' | 'Absent' | 'Late' | 'Half Day'

export interface AttendanceRecord {
  id: EntityId
  studentId: number
  date: string
  status: AttendanceStatus
}

export interface Mark {
  id: EntityId
  studentId: number
  subjectId: number
  exam: string
  marksObtained: number
  totalMarks: number
}

export interface Announcement {
  id: EntityId
  title: string
  message: string
  date: string
  audience: string
}

export interface Holiday {
  id: EntityId
  title: string
  date: string
  endDate: string
  type: 'Holiday' | 'Exam' | 'School Event'
  description: string
}
