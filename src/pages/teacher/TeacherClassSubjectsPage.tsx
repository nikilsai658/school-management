import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAssignedSubjects } from '../../hooks/useAssignedSubjects'
import { api } from '../../lib/api'
import type { ClassSubjectMap, Mark, Student, Subject } from '../../types'

export default function TeacherClassSubjectsPage() {
  const { className = '' } = useParams()
  const navigate = useNavigate()
  const assignedSubjectIds = useAssignedSubjects()
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [mappings, setMappings] = useState<ClassSubjectMap[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [marks, setMarks] = useState<Mark[]>([])
  const decodedClassName = decodeURIComponent(className)

  useEffect(() => {
    Promise.all([
      api.get<Subject[]>('/subjects'),
      api.get<ClassSubjectMap[]>('/classSubjects'),
      api.get<Student[]>('/students'),
      api.get<Mark[]>('/marks'),
    ]).then(([subjectList, mappingList, studentList, markList]) => {
      setSubjects(subjectList)
      setMappings(mappingList)
      setStudents(studentList)
      setMarks(markList)
    })
  }, [])

  const mapping = mappings.find((item) => item.className === decodedClassName)
  const assignedSubjects = subjects
    .filter((subject) => assignedSubjectIds.includes(Number(subject.id)))
    .filter((subject) => mapping?.subjectIds.includes(Number(subject.id)))
  const classStudents = students.filter((student) => student.className === decodedClassName)

  return (
    <div className="page">
      <div className="page-header row">
        <div>
          <p className="eyebrow">Teacher Portal / Assigned Subjects</p>
          <h1>{decodedClassName}</h1>
          <p className="muted">Subjects assigned to you for this class.</p>
        </div>
        <button type="button" className="btn btn-ghost" onClick={() => navigate('/teacher')}>
          Back to Classes
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card"><span className="stat-label">Students</span><div className="stat-value">{classStudents.length}</div></div>
        <div className="stat-card"><span className="stat-label">Assigned Subjects</span><div className="stat-value">{assignedSubjects.length}</div></div>
      </div>

      {assignedSubjects.length === 0 ? (
        <div className="panel">
          <h2>No subjects assigned for this class</h2>
          <p className="muted">The admin has not mapped an assigned subject to {decodedClassName}.</p>
        </div>
      ) : (
        <div className="teacher-subject-grid">
          {assignedSubjects.map((subject) => {
            const studentIds = new Set(classStudents.map((student) => Number(student.id)))
            const subjectMarks = marks.filter((mark) =>
              Number(mark.subjectId) === Number(subject.id) &&
              studentIds.has(Number(mark.studentId)),
            )
            return (
              <button
                type="button"
                className="teacher-subject-card"
                key={subject.id}
                onClick={() => navigate(`/teacher/scores?className=${encodeURIComponent(decodedClassName)}&subjectId=${subject.id}`)}
              >
                <span className="teacher-card-kicker">Assigned Subject</span>
                <strong>{subject.name}</strong>
                <span className="teacher-card-meta">{subjectMarks.length} score record(s)</span>
                <span className="teacher-card-action">Manage Scores →</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
