import { useEffect, useState } from 'react'
import { useAuth } from '../../context/useAuth'
import { api } from '../../lib/api'
import type { AttendanceRecord } from '../../types'

export default function MyAttendancePage() {
  const { user } = useAuth()
  const [records, setRecords] = useState<AttendanceRecord[]>([])

  useEffect(() => {
    if (!user?.studentId) return
    api.get<AttendanceRecord[]>('/attendance').then((items) => {
      const studentItems = items.filter((record) => Number(record.studentId) === Number(user.studentId))
      const latestByDate = new Map<string, AttendanceRecord>()
      for (const record of studentItems) {
        if (!latestByDate.has(record.date)) latestByDate.set(record.date, record)
      }
      setRecords([...latestByDate.values()].sort((left, right) => right.date.localeCompare(left.date)))
    })
  }, [user?.studentId])

  const total = records.length
  const present = records.filter((r) => r.status === 'Present').length
  const absent = records.filter((r) => r.status === 'Absent').length
  const late = records.filter((r) => r.status === 'Late').length
  const halfDay = records.filter((r) => r.status === 'Half Day').length
  const attendedWeight = present + (halfDay * 0.5)
  const pct = total ? Math.round((attendedWeight / total) * 100) : 0

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Student Portal</p>
          <h1>My Attendance</h1>
          <p className="muted">Your attendance record and summary.</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card"><div className="stat-dot blue" /><div className="stat-value">{total}</div><div className="stat-label">Total Days</div></div>
        <div className="stat-card"><div className="stat-dot green" /><div className="stat-value">{present}</div><div className="stat-label">Present</div></div>
        <div className="stat-card"><div className="stat-dot red" /><div className="stat-value">{absent}</div><div className="stat-label">Absent</div></div>
        <div className="stat-card"><div className="stat-dot amber" /><div className="stat-value">{halfDay}</div><div className="stat-label">Half Day</div></div>
        <div className="stat-card"><div className="stat-dot amber" /><div className="stat-value">{pct}%</div><div className="stat-label">Attendance Rate</div></div>
      </div>

      <div className="panel">
        <div className="panel-header"><h2>Attendance History</h2><span className="muted small">{late} late day(s)</span></div>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Date</th><th>Status</th></tr></thead>
            <tbody>
              {records.length === 0 ? <tr><td colSpan={2} className="empty">No attendance records found.</td></tr> :
                records.map((r) => (
                  <tr key={r.id}>
                    <td>{r.date}</td>
                    <td><span className={`status-pill ${r.status === 'Half Day' ? 'status-half-day' : `status-${r.status.toLowerCase()}`}`}>{r.status}</span></td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

