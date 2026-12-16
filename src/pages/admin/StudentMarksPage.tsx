import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import ConfirmDialog from '../../components/ConfirmDialog'
import Dialog from '../../components/Dialog'
import { subjectsForClass } from '../../lib/classSubjects'
import { api } from '../../lib/api'
import type { ClassSubjectMap, EntityId, Mark, Student, Subject } from '../../types'

const empty = (studentId: string) => ({
  studentId,
  subjectId: '',
  exam: 'Midterm',
  marksObtained: '',
  totalMarks: '100',
})

export default function StudentMarksPage() {
  const { studentId } = useParams()
  const navigate = useNavigate()
  const [student, setStudent] = useState<Student | null>(null)
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [mappings, setMappings] = useState<ClassSubjectMap[]>([])
  const [marks, setMarks] = useState<Mark[]>([])
  const [form, setForm] = useState(empty(studentId || ''))
  const [editingId, setEditingId] = useState<EntityId | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Mark | null>(null)

  const load = () => {
    if (!studentId) return
    Promise.all([
      api.get<Student>(`/students/${studentId}`),
      api.get<Subject[]>('/subjects'),
      api.get<ClassSubjectMap[]>('/classSubjects'),
      api.get<Mark[]>(`/marks?studentId=${studentId}`),
    ]).then(([studentData, subjectList, mappingList, markList]) => {
      setStudent(studentData)
      setSubjects(subjectList)
      setMappings(mappingList)
      setMarks(markList)
    })
  }

  useEffect(() => { load() }, [studentId])

  const reset = () => {
    setForm(empty(studentId || ''))
    setEditingId(null)
    setShowForm(false)
  }

  const classSubjects = student ? subjectsForClass(student.className, subjects, mappings) : []
  const pct = (mark: Mark) => Math.round((mark.marksObtained / mark.totalMarks) * 100)
  const gradeFor = (percent: number) =>
    percent >= 90 ? 'A+' : percent >= 80 ? 'A' : percent >= 70 ? 'B' : percent >= 60 ? 'C' : percent >= 50 ? 'D' : 'F'

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const payload = {
      studentId: Number(studentId),
      subjectId: Number(form.subjectId),
      exam: form.exam,
      marksObtained: Number(form.marksObtained),
      totalMarks: Number(form.totalMarks),
    }
    if (editingId !== null) {
      await api.put(`/marks/${editingId}`, { ...payload, id: editingId })
    } else {
      await api.post('/marks', payload)
    }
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
    setShowForm(true)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    await api.del(`/marks/${deleteTarget.id}`)
    setDeleteTarget(null)
    load()
  }

  const subjectName = (id: number) =>
    subjects.find((subject) => Number(subject.id) === id)?.name || `Subject #${id}`
  const average = marks.length
    ? Math.round(marks.reduce((sum, mark) => sum + pct(mark), 0) / marks.length)
    : null

  return (
    <div className="page">
      <div className="page-header row">
        <div>
          <p className="eyebrow">Admin / Marks</p>
          <h1>{student?.name || 'Student Marks'}</h1>
          <p className="muted">
            {student ? `Roll ${student.rollNo} · ${student.className}` : 'Loading student details...'}
          </p>
        </div>
        <div className="form-actions">
          <button type="button" className="btn btn-ghost" onClick={() => navigate('/admin/marks')}>Back to Students</button>
          <button type="button" className="btn btn-primary" disabled={classSubjects.length === 0} onClick={() => { reset(); setShowForm(true) }}>+ Add Mark</button>
        </div>
      </div>

      {classSubjects.length === 0 && (
        <div className="error-banner">No subjects are mapped for this student's class.</div>
      )}

      <div className="stats-grid">
        <div className="stat-card"><span className="stat-label">Exam Records</span><div className="stat-value">{marks.length}</div></div>
        <div className="stat-card"><span className="stat-label">Average</span><div className="stat-value">{average === null ? '-' : `${average}%`}</div></div>
        <div className="stat-card"><span className="stat-label">Mapped Subjects</span><div className="stat-value">{classSubjects.length}</div></div>
      </div>

      <div className="panel">
        <div className="panel-header"><h2>Marks Records</h2></div>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Subject</th><th>Exam</th><th>Marks</th><th>Percentage</th><th>Grade</th><th>Actions</th></tr></thead>
            <tbody>
              {marks.length === 0 ? (
                <tr><td colSpan={6} className="empty">No marks recorded for this student.</td></tr>
              ) : marks.map((mark) => {
                const percent = pct(mark)
                const grade = gradeFor(percent)
                return (
                  <tr key={mark.id}>
                    <td className="strong">{subjectName(mark.subjectId)}</td>
                    <td>{mark.exam}</td>
                    <td>{mark.marksObtained} / {mark.totalMarks}</td>
                    <td>{percent}%</td>
                    <td><span className={`grade grade-${grade.replace('+', 'p')}`}>{grade}</span></td>
                    <td className="actions">
                      <button type="button" className="btn btn-small btn-ghost" onClick={() => handleEdit(mark)}>Edit</button>
                      <button type="button" className="btn btn-small btn-danger" onClick={() => setDeleteTarget(mark)}>Delete</button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog
        open={showForm}
        title={editingId !== null ? 'Edit Mark' : 'Add Mark'}
        description={`Record marks for ${student?.name || 'this student'} in a mapped subject.`}
        onClose={reset}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={reset}>Cancel</button>
            <button type="submit" form="student-mark-form" className="btn btn-primary" disabled={!form.subjectId}>
              {editingId !== null ? 'Update Mark' : 'Save Mark'}
            </button>
          </>
        }
      >
        <form id="student-mark-form" className="form-grid dialog-form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Subject</span>
            <select value={form.subjectId} onChange={(event) => setForm({ ...form, subjectId: event.target.value })} required>
              <option value="">Select subject</option>
              {classSubjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}
            </select>
          </label>
          <label className="field"><span>Exam</span><input value={form.exam} onChange={(event) => setForm({ ...form, exam: event.target.value })} required /></label>
          <label className="field"><span>Marks Obtained</span><input type="number" min={0} value={form.marksObtained} onChange={(event) => setForm({ ...form, marksObtained: event.target.value })} required /></label>
          <label className="field"><span>Total Marks</span><input type="number" min={1} value={form.totalMarks} onChange={(event) => setForm({ ...form, totalMarks: event.target.value })} required /></label>
        </form>
      </Dialog>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Mark"
        message={deleteTarget ? `Delete the ${deleteTarget.exam} score for ${student?.name || 'this student'}?` : ''}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  )
}
