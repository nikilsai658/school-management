import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import ConfirmDialog from '../../components/ConfirmDialog'
import Dialog from '../../components/Dialog'
import { useAssignedSubjects } from '../../hooks/useAssignedSubjects'
import { subjectsForClass } from '../../lib/classSubjects'
import { api } from '../../lib/api'
import { gradeClass, gradeFor, scorePercent } from '../../lib/grades'
import type { ClassSubjectMap, EntityId, Mark, Student, Subject } from '../../types'

interface ScoreForm {
  studentId: string
  subjectId: string
  exam: string
  marksObtained: string
  totalMarks: string
}

const empty: ScoreForm = { studentId: '', subjectId: '', exam: 'Midterm', marksObtained: '', totalMarks: '100' }

export default function TeacherScoresPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const contextClassName = searchParams.get('className') || ''
  const contextSubjectId = Number(searchParams.get('subjectId') || 0)
  const assignedSubjectIds = useAssignedSubjects()
  const [students, setStudents] = useState<Student[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [mappings, setMappings] = useState<ClassSubjectMap[]>([])
  const [marks, setMarks] = useState<Mark[]>([])
  const [form, setForm] = useState<ScoreForm>(empty)
  const [editingId, setEditingId] = useState<EntityId | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Mark | null>(null)
  const [filterStudent, setFilterStudent] = useState('all')
  const [error, setError] = useState('')
  const assignedKey = assignedSubjectIds.join(',')
  const hasAssignedSubjects = assignedSubjectIds.length > 0

  const load = () => {
    Promise.all([
      api.get<Student[]>('/students'),
      api.get<Subject[]>('/subjects'),
      api.get<ClassSubjectMap[]>('/classSubjects'),
      api.get<Mark[]>('/marks'),
    ]).then(([s, sub, map, m]) => {
      setStudents(s)
      setSubjects(sub)
      setMappings(map)
      setMarks(m)
    })
  }

  useEffect(() => { load() }, [assignedKey])

  const selectedStudent = students.find((student) => Number(student.id) === Number(form.studentId))
  const allowedSubjectsForStudent = selectedStudent
    ? subjectsForClass(selectedStudent.className, subjects, mappings)
        .filter((subject) => assignedSubjectIds.includes(Number(subject.id)))
    : []

  const studentName = (id: number) => students.find((s) => Number(s.id) === id)?.name || `Student #${id}`
  const subjectName = (id: number) => subjects.find((s) => Number(s.id) === id)?.name || `Subject #${id}`
  const isMarkAllowed = (mark: Mark) => {
    const student = students.find((item) => Number(item.id) === mark.studentId)
    if (!student || !assignedSubjectIds.includes(mark.subjectId)) return false
    return subjectsForClass(student.className, subjects, mappings).some((subject) => Number(subject.id) === mark.subjectId)
  }
  const visibleMarks = marks
    .filter(isMarkAllowed)
    .filter((mark) => {
      if (!contextClassName) return true
      const student = students.find((item) => Number(item.id) === mark.studentId)
      return student?.className === contextClassName
    })
    .filter((mark) => !contextSubjectId || mark.subjectId === contextSubjectId)
    .filter((mark) => filterStudent === 'all' || mark.studentId === Number(filterStudent))

  const reset = () => {
    setForm(empty)
    setEditingId(null)
    setShowForm(false)
    setError('')
  }

  const handleStudentChange = (studentId: string) => {
    const student = students.find((item) => Number(item.id) === Number(studentId))
    const allowed = student
      ? subjectsForClass(student.className, subjects, mappings)
          .filter((subject) => assignedSubjectIds.includes(Number(subject.id)))
      : []
    const keepSubject = allowed.some((subject) => String(subject.id) === form.subjectId)
    setForm({ ...form, studentId, subjectId: keepSubject ? form.subjectId : '' })
    setError('')
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const subjectId = Number(form.subjectId)
    if (!allowedSubjectsForStudent.some((subject) => Number(subject.id) === subjectId)) {
      setError('Choose a subject mapped to this class and assigned to you.')
      return
    }
    const payload = {
      studentId: Number(form.studentId),
      subjectId,
      exam: form.exam,
      marksObtained: Number(form.marksObtained),
      totalMarks: Number(form.totalMarks),
    }
    if (editingId !== null) await api.put(`/marks/${editingId}`, { ...payload, id: editingId })
    else await api.post('/marks', payload)
    reset()
    load()
  }

  const handleEdit = (mark: Mark) => {
    setEditingId(mark.id)
    setForm({
      studentId: String(mark.studentId),
      subjectId: String(mark.subjectId),
      exam: mark.exam,
      marksObtained: String(mark.marksObtained),
      totalMarks: String(mark.totalMarks),
    })
    setError('')
    setShowForm(true)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    await api.del(`/marks/${deleteTarget.id}`)
    setDeleteTarget(null)
    load()
  }

  const isEditing = editingId !== null

  return (
    <div className="page">
      <div className="page-header row">
        <div>
          <p className="eyebrow">Teacher Portal</p>
          <h1>Student Scores</h1>
          <p className="muted">Update marks only for your assigned subjects and each student's class subjects.</p>
        </div>
        {hasAssignedSubjects && (
          <button className="btn btn-primary" onClick={() => { reset(); setShowForm(true) }}>+ Add Score</button>
        )}
      </div>

      {contextClassName && (
        <div className="teacher-context-banner">
          <div>
            <span>Selected Assignment</span>
            <strong>{contextClassName}{contextSubjectId ? ` · ${subjectName(contextSubjectId)}` : ''}</strong>
          </div>
          <button type="button" className="btn btn-ghost btn-small" onClick={() => navigate('/teacher/scores')}>Clear Filter</button>
        </div>
      )}

      {!hasAssignedSubjects ? (
        <div className="panel">
          <h2>No subjects assigned yet</h2>
          <p className="muted">Ask an admin to assign subjects to your teacher account.</p>
        </div>
      ) : (
        <>
          <Dialog
            open={showForm}
            title={isEditing ? 'Edit Score' : 'Add Score'}
            description="Subjects are limited to your assignments and the selected class mapping."
            onClose={reset}
            footer={
              <>
                <button type="button" className="btn btn-ghost" onClick={reset}>Cancel</button>
                <button type="submit" form="score-form" className="btn btn-primary" disabled={!selectedStudent || allowedSubjectsForStudent.length === 0}>
                  {isEditing ? 'Update Score' : 'Save Score'}
                </button>
              </>
            }
          >
            <form id="score-form" className="form-grid dialog-form" onSubmit={handleSubmit}>
              <label className="field">
                <span>Student</span>
                <select value={form.studentId} onChange={(e) => handleStudentChange(e.target.value)} required>
                  <option value="">Select student</option>
                  {students.map((s) => <option key={s.id} value={s.id}>{s.name} · {s.className}</option>)}
                </select>
              </label>
              <label className="field">
                <span>Subject</span>
                <select
                  value={form.subjectId}
                  onChange={(e) => setForm({ ...form, subjectId: e.target.value })}
                  required
                  disabled={!selectedStudent || allowedSubjectsForStudent.length === 0}
                >
                  <option value="">{selectedStudent ? 'Select subject' : 'Select a student first'}</option>
                  {allowedSubjectsForStudent.map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}
                </select>
              </label>
              <label className="field"><span>Exam</span><input value={form.exam} onChange={(e) => setForm({ ...form, exam: e.target.value })} required /></label>
              <label className="field"><span>Marks Obtained</span><input type="number" min={0} value={form.marksObtained} onChange={(e) => setForm({ ...form, marksObtained: e.target.value })} required /></label>
              <label className="field"><span>Total Marks</span><input type="number" min={1} value={form.totalMarks} onChange={(e) => setForm({ ...form, totalMarks: e.target.value })} required /></label>
              {selectedStudent && allowedSubjectsForStudent.length === 0 && (
                <div className="error-banner full">No mapped and assigned subjects for class {selectedStudent.className}.</div>
              )}
              {error && <div className="error-banner full">{error}</div>}
            </form>
          </Dialog>

          <div className="panel">
            <div className="panel-header row">
              <h2>Scores by Student</h2>
              <label className="field inline-filter">
                <span>Filter</span>
                <select value={filterStudent} onChange={(e) => setFilterStudent(e.target.value)}>
                  <option value="all">All students</option>
                  {students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </label>
            </div>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Student</th><th>Subject</th><th>Exam</th><th>Score</th><th>Percentage</th><th>Grade</th><th>Actions</th></tr></thead>
                <tbody>
                  {visibleMarks.length === 0 ? <tr><td colSpan={7} className="empty">No scores for your mapped subjects yet.</td></tr> :
                    visibleMarks.map((mark) => {
                      const percent = scorePercent(mark)
                      const grade = gradeFor(percent)
                      return (
                        <tr key={mark.id}>
                          <td className="strong">{studentName(mark.studentId)}</td>
                          <td><span className="pill pill-subject">{subjectName(mark.subjectId)}</span></td>
                          <td>{mark.exam}</td>
                          <td>{mark.marksObtained} / {mark.totalMarks}</td>
                          <td>{percent}%</td>
                          <td><span className={gradeClass(grade)}>{grade}</span></td>
                          <td className="actions">
                            <button className="btn btn-small btn-ghost" onClick={() => handleEdit(mark)}>Edit</button>
                            <button className="btn btn-small btn-danger" onClick={() => setDeleteTarget(mark)}>Delete</button>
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

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Score"
        message={deleteTarget ? `Delete the ${deleteTarget.exam} score for ${studentName(deleteTarget.studentId)}?` : ''}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  )
}
