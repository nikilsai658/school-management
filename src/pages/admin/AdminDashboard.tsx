import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import type { Student, AttendanceRecord, Mark, Announcement, User } from '../../types'

export default function AdminDashboard() {
  const [stats, setStats] = useState({ students: 0, teachers: 0, attendance: 0, marks: 0, announcements: 0 })
  const [recent, setRecent] = useState<Announcement[]>([])

  useEffect(() => {
    Promise.all([
      api.get<Student[]>('/students'),
      api.get<User[]>('/users?role=teacher'),
      api.get<AttendanceRecord[]>('/attendance'),
      api.get<Mark[]>('/marks'),
      api.get<Announcement[]>('/announcements'),
    ]).then(([students, teachers, attendance, marks, announcements]) => {
      setStats({
        students: students.length,
        teachers: teachers.length,
        attendance: attendance.length,
        marks: marks.length,
        announcements: announcements.length,
      })
      setRecent([...announcements].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3))
    })
  }, [])

  const cards = [
    { label: 'Total Students', value: stats.students, tone: 'blue' },
    { label: 'Teachers', value: stats.teachers, tone: 'purple' },
    { label: 'Attendance Records', value: stats.attendance, tone: 'green' },
    { label: 'Marks Entries', value: stats.marks, tone: 'amber' },
    { label: 'Announcements', value: stats.announcements, tone: 'purple' },
  ]

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Overview</p>
          <h1>Admin Dashboard</h1>
          <p className="muted">Manage students, attendance, marks, and announcements.</p>
        </div>
      </div>

      <div className="stats-grid">
        {cards.map((c) => (
          <div className="stat-card" key={c.label}>
            <div className={`stat-dot ${c.tone}`} />
            <div className="stat-value">{c.value}</div>
            <div className="stat-label">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="panel">
        <div className="panel-header">
          <h2>Recent Announcements</h2>
        </div>
        {recent.length === 0 ? (
          <p className="muted">No announcements yet.</p>
        ) : (
          <ul className="list">
            {recent.map((a) => (
              <li key={a.id} className="list-item">
                <div>
                  <div className="list-title">{a.title}</div>
                  <div className="muted small">{a.message}</div>
                </div>
                <div className="list-meta">{a.date}</div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
