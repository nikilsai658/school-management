import { useEffect, useState } from 'react'
import Dialog from '../../components/Dialog'
import { useAssignedClasses } from '../../hooks/useAssignedClasses'
import { api } from '../../lib/api'
import type { AttendanceRecord, AttendanceStatus, Student } from '../../types'

const today = () => new Date().toISOString().slice(0, 10)

export default function TeacherAttendancePage() {
  const assignedClasses = useAssignedClasses()
  const [students, setStudents] = useState<Student[]>([])
  const [records, setRecords] = useState<AttendanceRecord[]>([])
  const [selectedClass, setSelectedClass] = useState('')
  const [date, setDate] = useState(today)
  const [statuses, setStatuses] = useState<Record<number, AttendanceStatus>>({})
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState('')
  const [savingId, setSavingId] = useState<number | null>(null)
  const [studentSearch, setStudentSearch] = useState('')
  const assignedKey = assignedClasses.join(',')

  const loadAttendance = async () => {
    try {
      const [studentList, attendanceList] = await Promise.all([
        api.get<Student[]>('/students'),
        api.get<AttendanceRecord[]>('/attendance'),
      ])
      setStudents(studentList)
      setRecords(attendanceList)
      setError('')
    } catch {
      setError('Could not load attendance. Please refresh and try again.')
    }
  }

  useEffect(() => {
    loadAttendance()
  }, [assignedKey])

  const effectiveClass = selectedClass || assignedClasses[0] || ''

  const classStudents = students
    .filter((student) => assignedClasses.includes(student.className))
    .filter((student) => !effectiveClass || student.className === effectiveClass)
    .sort((a, b) => Number(a.rollNo) - Number(b.rollNo) || a.name.localeCompare(b.name))

  const recordsForView = records.filter((record) => record.date === date)
  const statusFor = (studentId: number) =>
    recordsForView.find((record) => Number(record.studentId) === studentId)?.status

  const markedCount = classStudents.filter((student) => Boolean(statusFor(Number(student.id)))).length
  const presentCount = classStudents.filter((student) => statusFor(Number(student.id)) === 'Present').length
  const absentCount = classStudents.filter((student) => statusFor(Number(student.id)) === 'Absent').length
  const lateCount = classStudents.filter((student) => statusFor(Number(student.id)) === 'Late').length
  const halfDayCount = classStudents.filter((student) => statusFor(Number(student.id)) === 'Half Day').length
  const normalizedSearch = studentSearch.trim().toLowerCase()
  const visibleStudents = classStudents.filter((student) =>
    !normalizedSearch ||
    student.name.toLowerCase().includes(normalizedSearch) ||
    student.rollNo.toLowerCase().includes(normalizedSearch),
  )

  const openForm = () => {
    if (!effectiveClass || classStudents.length === 0) {
      setError('Select a class with students first.')
      return
    }
    const initial = classStudents.reduce<Record<number, AttendanceStatus>>((acc, student) => {
      acc[Number(student.id)] = statusFor(Number(student.id)) ?? 'Present'
      return acc
    }, {})
    setStatuses(initial)
    setError('')
    setShowForm(true)
  }

  const handleSave = async () => {
    setError('')
    try {
      for (const student of classStudents) {
        const studentId = Number(student.id)
        const status = statuses[studentId] ?? 'Present'
        const fresh = await api.get<AttendanceRecord[]>('/attendance')
        const existing = fresh.filter(
          (record) => Number(record.studentId) === studentId && record.date === date,
        )
        if (existing.length === 0) {
          await api.post('/attendance', { studentId, date, status })
        } else {
          await api.put(`/attendance/${existing[0].id}`, { ...existing[0], status })
          for (const duplicate of existing.slice(1)) {
            await api.del(`/attendance/${duplicate.id}`)
          }
        }
      }
      setShowForm(false)
      await loadAttendance()
    } catch {
      setError('Could not save attendance. Please try again.')
    }
  }

  const handleStatusChange = async (studentId: number, status: AttendanceStatus | '') => {
    setSavingId(studentId)
    setError('')
    try {
      const fresh = await api.get<AttendanceRecord[]>('/attendance')
      const existing = fresh.filter(
        (record) => Number(record.studentId) === studentId && record.date === date,
      )
      if (status === '') {
        await Promise.all(existing.map((record) => api.del(`/attendance/${record.id}`)))
      } else {
        if (existing.length === 0) {
          await api.post<AttendanceRecord>('/attendance', { studentId, date, status })
        } else {
          await api.put<AttendanceRecord>(`/attendance/${existing[0].id}`, { ...existing[0], status })
          for (const duplicate of existing.slice(1)) {
            await api.del(`/attendance/${duplicate.id}`)
          }
        }
      }
      await loadAttendance()
    } catch {
      setError('Could not save attendance. Please try again.')
    } finally {
      setSavingId(null)
    }
  }

  return (
    <div className="page">
      <div className="page-header row">
        <div>
          <p className="eyebrow">Teacher Portal</p>
          <h1>Daily Attendance</h1>
          <p className="muted">Mark attendance for your assigned class and update half-day leave when needed.</p>
        </div>
        <button className="btn btn-primary" disabled={assignedClasses.length === 0} onClick={openForm}>
          + Mark Attendance
        </button>
      </div>

      {assignedClasses.length === 0 ? (
        <div className="panel">
          <h2>No classes assigned yet</h2>
          <p className="muted">Ask an admin to assign a class to your teacher account.</p>
        </div>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card"><span className="stat-label">Students</span><div className="stat-value">{classStudents.length}</div></div>
            <div className="stat-card"><span className="stat-label">Marked</span><div className="stat-value">{markedCount}</div></div>
            <div className="stat-card"><span className="stat-label">Present</span><div className="stat-value">{presentCount}</div></div>
            <div className="stat-card"><span className="stat-label">Absent</span><div className="stat-value">{absentCount}</div></div>
            <div className="stat-card"><span className="stat-label">Late</span><div className="stat-value">{lateCount}</div></div>
            <div className="stat-card"><span className="stat-label">Half Day</span><div className="stat-value">{halfDayCount}</div></div>
          </div>

          <div className="panel">
            <div className="panel-header row">
              <h2>{effectiveClass || 'Select a class'} · {date}</h2>
              <div className="filter-row">
                <label className="field inline-filter attendance-search">
                  <span>Search</span>
                  <input
                    type="search"
                    value={studentSearch}
                    onChange={(event) => setStudentSearch(event.target.value)}
                    placeholder="Name or roll number"
                  />
                </label>
                <label className="field inline-filter">
                  <span>Class</span>
                  <select value={effectiveClass} onChange={(e) => setSelectedClass(e.target.value)}>
                    {assignedClasses.map((className) => <option key={className} value={className}>{className}</option>)}
                  </select>
                </label>
                <label className="field inline-filter">
                  <span>Date</span>
                  <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                </label>
                {studentSearch && (
                  <button type="button" className="btn btn-ghost btn-small" onClick={() => setStudentSearch('')}>Clear Search</button>
                )}
                <button type="button" className="btn btn-ghost btn-small" onClick={loadAttendance}>Refresh</button>
              </div>
            </div>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Roll</th><th>Student</th><th>Status</th></tr></thead>
                <tbody>
                  {visibleStudents.length === 0 ? (
                    <tr><td colSpan={3} className="empty">No students in this class.</td></tr>
                  ) : visibleStudents.map((student) => {
                    const status = statusFor(Number(student.id))
                    const studentId = Number(student.id)
                    return (
                      <tr key={student.id}>
                        <td>{student.rollNo}</td>
                        <td className="strong">{student.name}</td>
                        <td>
                          <select
                            className="attendance-status-select"
                            value={status ?? ''}
                            disabled={savingId === studentId}
                            aria-label={`Attendance status for ${student.name}, roll ${student.rollNo}`}
                            onChange={(event) => handleStatusChange(studentId, event.target.value as AttendanceStatus)}
                          >
                            <option value="">Not marked</option>
                            <option value="Present">Present</option>
                            <option value="Absent">Absent</option>
                            <option value="Late">Late</option>
                            <option value="Half Day">Half Day</option>
                          </select>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <Dialog
        open={showForm}
        title={`Mark Attendance · ${effectiveClass}`}
        description={`Set each student's status for ${date}. Save once to update the whole class.`}
        onClose={() => setShowForm(false)}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
            <button type="button" className="btn btn-primary" onClick={handleSave}>Save Attendance</button>
          </>
        }
      >
        {error && <div className="error-banner">{error}</div>}
        <div className="attendance-grid">
          {classStudents.map((student) => {
            const studentId = Number(student.id)
            return (
              <label className="attendance-row" key={student.id}>
                <span>
                  <strong>{student.name}</strong>
                  <small>Roll {student.rollNo}</small>
                </span>
                <select
                  value={statuses[studentId] ?? 'Present'}
                  onChange={(e) => setStatuses((current) => ({ ...current, [studentId]: e.target.value as AttendanceStatus }))}
                >
                  <option>Present</option>
                  <option>Absent</option>
                  <option>Late</option>
                  <option>Half Day</option>
                </select>
              </label>
            )
          })}
        </div>
      </Dialog>
    </div>
  )
}
