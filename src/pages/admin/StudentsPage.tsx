import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import ConfirmDialog from '../../components/ConfirmDialog'
import Dialog from '../../components/Dialog'
import { api } from '../../lib/api'
import type { EntityId, SchoolClass, Student } from '../../types'

const empty: Omit<Student, 'id'> = {
  name: '',
  email: '',
  className: '',
  rollNo: '',
  dob: '',
  phone: '',
  guardian: '',
}

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([])
  const [classes, setClasses] = useState<SchoolClass[]>([])
  const [form, setForm] = useState<Omit<Student, 'id'>>(empty)
  const [editingId, setEditingId] = useState<EntityId | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null)

  const load = () => {
    Promise.all([
      api.get<Student[]>('/students'),
      api.get<SchoolClass[]>('/classes?_sort=name&_order=asc'),
    ]).then(([studentList, classList]) => {
      setStudents(studentList)
      setClasses(classList)
    })
  }
  useEffect(() => { load() }, [])

  const reset = () => {
    setForm(empty)
    setEditingId(null)
    setShowForm(false)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (editingId !== null) {
      await api.put<Student>(`/students/${editingId}`, { ...form, id: editingId })
    } else {
      await api.post<Student>('/students', form)
    }
    reset()
    load()
  }

  const handleEdit = (student: Student) => {
    const { id, ...rest } = student
    setForm(rest)
    setEditingId(id)
    setShowForm(true)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    await api.del(`/students/${deleteTarget.id}`)
    setDeleteTarget(null)
    load()
  }

  const set = (k: keyof Omit<Student, 'id'>, v: string) => setForm((f) => ({ ...f, [k]: v }))
  const isEditing = editingId !== null

  return (
    <div className="page">
      <div className="page-header row">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Students</h1>
          <p className="muted">Add, edit, and manage student records.</p>
        </div>
        <button className="btn btn-primary" onClick={() => { reset(); setShowForm(true) }}>+ Add Student</button>
      </div>

      <Dialog
        open={showForm}
        title={isEditing ? 'Edit Student' : 'Add Student'}
        description="Keep student details accurate so attendance and marks stay connected to the right record."
        onClose={reset}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={reset}>Cancel</button>
            <button type="submit" form="student-form" className="btn btn-primary">
              {isEditing ? 'Update Student' : 'Create Student'}
            </button>
          </>
        }
      >
        <form id="student-form" className="form-grid dialog-form" onSubmit={handleSubmit}>
          <label className="field"><span>Full Name</span><input value={form.name} onChange={(e) => set('name', e.target.value)} required /></label>
          <label className="field"><span>Email</span><input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} required /></label>
          <label className="field">
            <span>Class</span>
            <select value={form.className} onChange={(e) => set('className', e.target.value)} required>
              <option value="">Select class</option>
              {classes.map((schoolClass) => <option key={schoolClass.id} value={schoolClass.name}>{schoolClass.name}</option>)}
            </select>
          </label>
          <label className="field"><span>Roll No</span><input value={form.rollNo} onChange={(e) => set('rollNo', e.target.value)} required /></label>
          <label className="field"><span>Date of Birth</span><input type="date" value={form.dob} onChange={(e) => set('dob', e.target.value)} required /></label>
          <label className="field"><span>Phone</span><input value={form.phone} onChange={(e) => set('phone', e.target.value)} /></label>
          <label className="field full"><span>Guardian Name</span><input value={form.guardian} onChange={(e) => set('guardian', e.target.value)} /></label>
        </form>
      </Dialog>

      <div className="panel">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Roll</th>
                <th>Name</th>
                <th>Class</th>
                <th>Email</th>
                <th>Guardian</th>
                <th>Phone</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr><td colSpan={7} className="empty">No students found.</td></tr>
              ) : students.map((student) => (
                <tr key={student.id}>
                  <td>{student.rollNo}</td>
                  <td className="strong">{student.name}</td>
                  <td><span className="pill">{student.className}</span></td>
                  <td>{student.email}</td>
                  <td>{student.guardian}</td>
                  <td>{student.phone}</td>
                  <td className="actions">
                    <button className="btn btn-small btn-ghost" onClick={() => handleEdit(student)}>Edit</button>
                    <button className="btn btn-small btn-danger" onClick={() => setDeleteTarget(student)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Student"
        message={deleteTarget ? `Delete ${deleteTarget.name}'s record?` : ''}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  )
}
