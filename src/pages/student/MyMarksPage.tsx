import { useEffect, useState } from 'react'
import { useAuth } from '../../context/useAuth'
import { subjectsForClass } from '../../lib/classSubjects'
import { api } from '../../lib/api'
import { SCHOOL_NAME } from '../../lib/constants'
import schoolLogo from '../../assets/schoollogo.png'
import type { ClassSubjectMap, Mark, Student, Subject } from '../../types'

export default function MyMarksPage() {
  const { user } = useAuth()
  const [student, setStudent] = useState<Student | null>(null)
  const [marks, setMarks] = useState<Mark[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [mappings, setMappings] = useState<ClassSubjectMap[]>([])

  useEffect(() => {
    if (!user?.studentId) return
    Promise.all([
      api.get<Student>(`/students/${user.studentId}`),
      api.get<Mark[]>(`/marks?studentId=${user.studentId}`),
      api.get<Subject[]>('/subjects'),
      api.get<ClassSubjectMap[]>('/classSubjects'),
    ]).then(([s, m, sub, map]) => {
      setStudent(s)
      setMarks(m)
      setSubjects(sub)
      setMappings(map)
    })
  }, [user?.studentId])

  const classSubjects = student ? subjectsForClass(student.className, subjects, mappings) : []
  const gradeFor = (percent: number) => percent >= 90 ? 'A+' : percent >= 80 ? 'A' : percent >= 70 ? 'B' : percent >= 60 ? 'C' : percent >= 50 ? 'D' : 'F'

  return (
    <div className="page marksheet-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Student Portal</p>
          <h1>Mark Sheet</h1>
          <p className="muted">Download or print the official exam result sheet for parent reference.</p>
        </div>
        <button className="btn btn-primary" type="button" onClick={() => window.print()}>Download / Print Mark Sheet</button>
      </div>

      <div className="panel report marksheet">
        <div className="marksheet-letterhead">
          <img className="school-logo marksheet-logo" src={schoolLogo} alt="Shanthinikethan School logo" />
          <div>
            <h2>{SCHOOL_NAME}</h2>
            <p>Official Academic Mark Sheet</p>
          </div>
        </div>
        <div className="report-header">
          <div>
            <h2 className="report-title">Exam Mark Sheet</h2>
            <p className="muted">{SCHOOL_NAME} · SchoolHub Management System</p>
          </div>
          <div className="report-badge">Academic Session 2026–27</div>
        </div>
        <div className="report-student">
          <div><span className="label">Student Name</span><div className="value">{student?.name || '-'}</div></div>
          <div><span className="label">Roll No</span><div className="value">{student?.rollNo || '-'}</div></div>
          <div><span className="label">Class</span><div className="value">{student?.className || '-'}</div></div>
          <div><span className="label">Guardian</span><div className="value">{student?.guardian || '-'}</div></div>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Subject</th><th>Exam</th><th>Marks</th><th>Percentage</th><th>Grade</th></tr></thead>
            <tbody>
              {classSubjects.length === 0 ? (
                <tr><td colSpan={5} className="empty">No subjects are mapped for your class yet.</td></tr>
              ) : classSubjects.flatMap((subject) => {
                const subjectMarks = marks.filter((mark) => Number(mark.subjectId) === Number(subject.id))
                if (subjectMarks.length === 0) {
                  return [
                    <tr key={`${subject.id}-empty`}>
                      <td className="strong">{subject.name}</td>
                      <td colSpan={4} className="muted small">Not recorded yet</td>
                    </tr>,
                  ]
                }
                return subjectMarks.map((mark) => {
                  const percent = Math.round((mark.marksObtained / mark.totalMarks) * 100)
                  const grade = gradeFor(percent)
                  return (
                    <tr key={mark.id}>
                      <td className="strong">{subject.name}</td>
                      <td>{mark.exam}</td>
                      <td>{mark.marksObtained} / {mark.totalMarks}</td>
                      <td>
                        <div className="bar-wrap">
                          <div className="bar" style={{ width: `${percent}%` }} />
                          <span className="bar-label">{percent}%</span>
                        </div>
                      </td>
                      <td><span className={`grade grade-${grade.replace('+', 'p')}`}>{grade}</span></td>
                    </tr>
                  )
                })
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
