import { useEffect, useState } from 'react'
import { useAuth } from '../../context/useAuth'
import { api } from '../../lib/api'
import type { Student, AttendanceRecord, Mark, Announcement } from '../../types'

export default function StudentDashboard() {
  const { user } = useAuth()
  const sid = user?.studentId
  const [student, setStudent] = useState<Student | null>(null)
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([])
  const [marks, setMarks] = useState<Mark[]>([])
  const [announcements, setAnnouncements] = useState<Announcement[]>([])

  useEffect(() => {
    if (!sid) return
    Promise.all([
      api.get<Student>(`/students/${sid}`),
      api.get<AttendanceRecord[]>(`/attendance?studentId=${sid}`),
      api.get<Mark[]>(`/marks?studentId=${sid}`),
      api.get<Announcement[]>('/announcements?_sort=date&_order=desc&_limit=3'),
    ]).then(([s, a, m, an]) => {
      setStudent(s)
      setAttendance(a)
      setMarks(m)
      setAnnouncements(an)
    })
  }, [sid])

  const present = attendance.filter((a) => a.status === 'Present').length
  const halfDay = attendance.filter((a) => a.status === 'Half Day').length
  const attendedWeight = present + (halfDay * 0.5)
  const attendancePct = attendance.length ? Math.round((attendedWeight / attendance.length) * 100) : 0
  const avg = marks.length ? Math.round(marks.reduce((sum, m) => sum + (m.marksObtained / m.totalMarks) * 100, 0) / marks.length) : 0

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Student Portal</p>
          <h1>Welcome, {student?.name || user?.name}</h1>
          <p className="muted">Here is a summary of your academic information.</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card"><div className="stat-dot blue" /><div className="stat-value">{student?.className || '-'}</div><div className="stat-label">Class</div></div>
        <div className="stat-card"><div className="stat-dot green" /><div className="stat-value">{attendancePct}%</div><div className="stat-label">Attendance</div></div>
        <div className="stat-card"><div className="stat-dot amber" /><div className="stat-value">{avg}%</div><div className="stat-label">Average Score</div></div>
        <div className="stat-card"><div className="stat-dot purple" /><div className="stat-value">{marks.length}</div><div className="stat-label">Exam Records</div></div>
      </div>

      <div className="two-col">
        <div className="panel">
          <div className="panel-header"><h2>My Profile</h2></div>
          {student ? (
            <div className="profile-grid">
              <div className="profile-row"><span>Name</span><strong>{student.name}</strong></div>
              <div className="profile-row"><span>Roll No</span><strong>{student.rollNo}</strong></div>
              <div className="profile-row"><span>Class</span><strong>{student.className}</strong></div>
              <div className="profile-row"><span>Email</span><strong>{student.email}</strong></div>
              <div className="profile-row"><span>Date of Birth</span><strong>{student.dob}</strong></div>
              <div className="profile-row"><span>Guardian</span><strong>{student.guardian}</strong></div>
              <div className="profile-row"><span>Phone</span><strong>{student.phone}</strong></div>
            </div>
          ) : <p className="muted">Profile not found.</p>}
        </div>

        <div className="panel">
          <div className="panel-header"><h2>Latest Announcements</h2></div>
          {announcements.length === 0 ? <p className="muted">No announcements.</p> : (
            <ul className="list">
              {announcements.map((a) => (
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
    </div>
  )
}

