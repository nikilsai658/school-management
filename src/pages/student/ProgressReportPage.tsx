import { useEffect, useState } from 'react'
import { useAuth } from '../../context/useAuth'
import { subjectsForClass } from '../../lib/classSubjects'
import { api } from '../../lib/api'
import { SCHOOL_NAME } from '../../lib/constants'
import schoolLogo from '../../assets/schoollogo.png'
import type { AttendanceRecord, ClassSubjectMap, Mark, Student, Subject } from '../../types'

export default function ProgressReportPage() {
  const { user } = useAuth()
  const sid = user?.studentId
  const [student, setStudent] = useState<Student | null>(null)
  const [marks, setMarks] = useState<Mark[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [mappings, setMappings] = useState<ClassSubjectMap[]>([])
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([])

  useEffect(() => {
    if (!sid) return
    Promise.all([
      api.get<Student>(`/students/${sid}`),
      api.get<Mark[]>(`/marks?studentId=${sid}`),
      api.get<Subject[]>('/subjects'),
      api.get<ClassSubjectMap[]>('/classSubjects'),
      api.get<AttendanceRecord[]>('/attendance'),
    ]).then(([s, m, sub, map, a]) => {
      setStudent(s)
      setMarks(m)
      setSubjects(sub)
      setMappings(map)
      setAttendance(a.filter((record) => Number(record.studentId) === Number(sid)))
    })
  }, [sid])

  const classSubjects = student ? subjectsForClass(student.className, subjects, mappings) : []
  const classSubjectIds = classSubjects.map((subject) => Number(subject.id))
  const reportMarks = marks.filter((mark) => classSubjectIds.includes(mark.subjectId))

  const pct = (mark: Mark) => Math.round((mark.marksObtained / mark.totalMarks) * 100)
  const gradeFor = (percent: number) => percent >= 90 ? 'A+' : percent >= 80 ? 'A' : percent >= 70 ? 'B' : percent >= 60 ? 'C' : percent >= 50 ? 'D' : 'F'

  const totalObtained = reportMarks.reduce((sum, mark) => sum + mark.marksObtained, 0)
  const totalMax = reportMarks.reduce((sum, mark) => sum + mark.totalMarks, 0)
  const overallPct = totalMax ? Math.round((totalObtained / totalMax) * 100) : 0
  const overallGrade = gradeFor(overallPct)
  const present = attendance.filter((record) => record.status === 'Present').length
  const halfDay = attendance.filter((record) => record.status === 'Half Day').length
  const attendedWeight = present + (halfDay * 0.5)
  const attendancePct = attendance.length ? Math.round((attendedWeight / attendance.length) * 100) : 0

  let remark = 'Needs improvement. Focus on weak subjects and attendance.'
  if (overallPct >= 85 && attendancePct >= 90) remark = 'Excellent performance. Keep up the outstanding work!'
  else if (overallPct >= 70) remark = 'Good progress. Consistent effort will lead to even better results.'
  else if (overallPct >= 50) remark = 'Satisfactory. There is room for improvement with regular study.'

  return (
    <div className="page">
      <div className="page-header row">
        <div>
          <p className="eyebrow">Student Portal</p>
          <h1>Progress Report</h1>
          <p className="muted">A consolidated view of your academic performance by class subjects.</p>
        </div>
        <button className="btn btn-primary" onClick={() => window.print()}>Download / Print Progress Report</button>
      </div>

      <div className="panel report professional-report">
        <div className="academic-letterhead">
          <img className="school-crest school-logo" src={schoolLogo} alt="Shanthinikethan School logo" />
          <div className="school-letterhead-text">
            <h2>{SCHOOL_NAME}</h2>
            <p>Academic Excellence &amp; Character Development</p>
          </div>
          <div className="report-session">
            <span>Progress Report</span>
            <strong>Academic Year 2026–27</strong>
          </div>
        </div>

        <div className="report-title-row">
          <h3>Student Academic Progress Report</h3>
          <span>Midterm Examination</span>
        </div>

        <div className="report-student professional-student">
          <div><span className="label">Student Name</span><div className="value">{student?.name || '-'}</div></div>
          <div><span className="label">Admission / Roll No.</span><div className="value">{student?.rollNo || '-'}</div></div>
          <div><span className="label">Class &amp; Section</span><div className="value">{student?.className || '-'}</div></div>
          <div><span className="label">Guardian</span><div className="value">{student?.guardian || '-'}</div></div>
        </div>

        <div className="table-wrap">
          <table className="table academic-table">
            <thead><tr><th>Subject</th><th>Assessment</th><th>Obtained</th><th>Maximum</th><th>Percentage</th><th>Grade</th></tr></thead>
            <tbody>
              {classSubjects.length === 0 ? (
                <tr><td colSpan={6} className="empty">No subjects are mapped for your class yet.</td></tr>
              ) : classSubjects.flatMap((subject) => {
                const subjectMarks = reportMarks.filter((mark) => Number(mark.subjectId) === Number(subject.id))
                if (subjectMarks.length === 0) {
                  return [
                    <tr key={`${subject.id}-empty`}>
                      <td className="strong">{subject.name}</td>
                      <td colSpan={5} className="muted small">Not recorded yet</td>
                    </tr>,
                  ]
                }
                return subjectMarks.map((mark) => {
                  const percent = pct(mark)
                  const grade = gradeFor(percent)
                  return (
                    <tr key={mark.id}>
                      <td className="strong">{subject.name}</td>
                      <td>{mark.exam}</td>
                      <td>{mark.marksObtained}</td>
                      <td>{mark.totalMarks}</td>
                      <td>{percent}%</td>
                      <td><span className={`grade grade-${grade.replace('+', 'p')}`}>{grade}</span></td>
                    </tr>
                  )
                })
              })}
            </tbody>
            {reportMarks.length > 0 && (
              <tfoot>
                <tr className="total-row">
                  <td colSpan={2} className="strong">Overall</td>
                  <td className="strong">{totalObtained}</td>
                  <td className="strong">{totalMax}</td>
                  <td className="strong">{overallPct}%</td>
                  <td><span className={`grade grade-${overallGrade.replace('+', 'p')}`}>{overallGrade}</span></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        <div className="report-summary professional-summary">
          <div className="summary-box summary-primary">
            <div className="summary-label">Overall Percentage</div>
            <div className="summary-value">{overallPct}%</div>
          </div>
          <div className="summary-box summary-grade">
            <div className="summary-label">Overall Grade</div>
            <div className="summary-value">{overallGrade}</div>
          </div>
          <div className="summary-box">
            <div className="summary-label">Attendance</div>
            <div className="summary-value">{attendancePct}%</div>
          </div>
          <div className="summary-box wide">
            <div className="summary-label">Teacher's Remark</div>
            <div className="summary-remark">{remark}</div>
          </div>
        </div>

        <div className="report-signatures">
          <div><span>Class Teacher</span></div>
          <div><span>Parent / Guardian</span></div>
          <div><span>Principal</span></div>
        </div>
        <div className="report-footer">
          This is a computer-generated academic progress report.
        </div>
      </div>
    </div>
  )
}
