import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import { useAssignedSubjects } from '../../hooks/useAssignedSubjects'
import { useAssignedClasses } from '../../hooks/useAssignedClasses'
import { api } from '../../lib/api'
import { gradeClass, gradeFor, scorePercent } from '../../lib/grades'
import type { ClassSubjectMap, Mark, Student, Subject } from '../../types'

export default function TeacherDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const assignedSubjectIds = useAssignedSubjects()
  const assignedClasses = useAssignedClasses()
  const [students, setStudents] = useState<Student[]>([])
  const [marks, setMarks] = useState<Mark[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [mappings, setMappings] = useState<ClassSubjectMap[]>([])
  const assignedKey = assignedSubjectIds.join(',')

  useEffect(() => {
    Promise.all([
      api.get<Student[]>('/students'),
      api.get<Mark[]>('/marks'),
      api.get<Subject[]>('/subjects'),
      api.get<ClassSubjectMap[]>('/classSubjects'),
    ]).then(([s, m, sub, maps]) => {
      setStudents(s)
      setMarks(m)
      setSubjects(sub)
      setMappings(maps)
    })
  }, [])

  const assignedMarks = marks.filter((m) => assignedSubjectIds.includes(m.subjectId))
  const studentCount = new Set(assignedMarks.map((m) => m.studentId)).size
  const average = assignedMarks.length
    ? Math.round(assignedMarks.reduce((sum, m) => sum + scorePercent(m), 0) / assignedMarks.length)
    : 0
  const assignedSubjects = subjects.filter((s) => assignedSubjectIds.includes(Number(s.id)))
  const studentName = (id: number) => students.find((s) => Number(s.id) === id)?.name || `Student #${id}`
  const subjectName = (id: number) => subjects.find((s) => Number(s.id) === id)?.name || `Subject #${id}`

  return (
    <div className="page" key={assignedKey}>
      <div className="page-header">
        <div>
          <p className="eyebrow">Teacher Portal</p>
          <h1>Welcome, {user?.name}</h1>
          <p className="muted">View student scores and update marks for subjects assigned by the admin.</p>
        </div>
      </div>

      {assignedSubjectIds.length === 0 ? (
        <div className="panel">
          <h2>No subjects assigned yet</h2>
          <p className="muted">Ask an admin to assign subjects to your teacher account.</p>
        </div>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card"><div className="stat-dot blue" /><div className="stat-value">{assignedSubjects.length}</div><div className="stat-label">Assigned Subjects</div></div>
            <div className="stat-card"><div className="stat-dot green" /><div className="stat-value">{studentCount}</div><div className="stat-label">Students With Scores</div></div>
            <div className="stat-card"><div className="stat-dot amber" /><div className="stat-value">{assignedMarks.length}</div><div className="stat-label">Score Entries</div></div>
            <div className="stat-card"><div className="stat-dot purple" /><div className="stat-value">{average}%</div><div className="stat-label">Average Score</div></div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <div>
                <h2>Assigned Classes</h2>
                <p className="muted small">Open a class to view your assigned subjects.</p>
              </div>
              <span className="pill">{assignedClasses.length} classes</span>
            </div>
            {assignedClasses.length === 0 ? (
              <p className="muted">No classes assigned yet.</p>
            ) : (
              <div className="teacher-class-grid">
                {assignedClasses.map((className) => {
                  const mapping = mappings.find((item) => item.className === className)
                  const subjectCount = (mapping?.subjectIds || [])
                    .filter((id) => assignedSubjectIds.includes(id)).length
                  const studentCountInClass = students.filter((student) => student.className === className).length
                  return (
                    <button
                      type="button"
                      className="teacher-class-card"
                      key={className}
                      onClick={() => navigate(`/teacher/classes/${encodeURIComponent(className)}`)}
                    >
                      <span className="teacher-card-kicker">Assigned Class</span>
                      <strong>{className}</strong>
                      <span className="teacher-card-meta">{subjectCount} subject(s) · {studentCountInClass} students</span>
                      <span className="teacher-card-action">View Subjects →</span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          <div className="panel">
            <div className="panel-header"><h2>Latest Scores</h2></div>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Student</th><th>Subject</th><th>Exam</th><th>Score</th><th>Grade</th></tr></thead>
                <tbody>
                  {assignedMarks.length === 0 ? <tr><td colSpan={5} className="empty">No scores recorded yet.</td></tr> :
                    assignedMarks.slice(-5).reverse().map((m) => {
                      const p = scorePercent(m)
                      const g = gradeFor(p)
                      return (
                        <tr key={m.id}>
                          <td className="strong">{studentName(m.studentId)}</td>
                          <td>{subjectName(m.subjectId)}</td>
                          <td>{m.exam}</td>
                          <td>{m.marksObtained} / {m.totalMarks}</td>
                          <td><span className={gradeClass(g)}>{g}</span></td>
                        </tr>
                      )
                    })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
