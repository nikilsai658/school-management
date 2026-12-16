import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import ConfirmDialog from '../../components/ConfirmDialog'
import Dialog from '../../components/Dialog'
import { api } from '../../lib/api'
import type { EntityId, SchoolClass, Student } from '../../types'

const empty = { name: '', section: '' }
const defaultClasses: SchoolClass[] = [
  { id: '1', name: 'Nursery' },
  { id: '2', name: 'LKG' },
  { id: '3', name: 'UKG' },
  { id: '4', name: 'Class 1' },
  { id: '5', name: 'Class 2' },
  { id: '6', name: 'Class 3' },
  { id: '7', name: 'Class 4' },
  { id: '8', name: 'Class 5' },
]

export default function ClassesPage() {
  const [classes, setClasses] = useState<SchoolClass[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [form, setForm] = useState(empty)
  const [editingId, setEditingId] = useState<EntityId | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<SchoolClass | null>(null)

  const load = () => {
    Promise.all([
      api.get<SchoolClass[]>('/classes'),
      api.get<Student[]>('/students'),
    ]).then(([classList, studentList]) => {
      setClasses(classList.length > 0 ? classList : defaultClasses)
      setStudents(studentList)
    }).catch(() => {
      setClasses(defaultClasses)
    })
  }

  useEffect(() => { load() }, [])

  const reset = () => {
    setForm(empty)
    setEditingId(null)
    setShowForm(false)
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const name = form.name.trim()
    if (!name) return
    const duplicate = classes.some((schoolClass) =>
      schoolClass.name.toLowerCase() === name.toLowerCase() &&
      schoolClass.id !== editingId,
    )
    if (duplicate) return
    if (editingId !== null) {
      await api.put<SchoolClass>(`/classes/${editingId}`, { ...form, name, id: editingId })
    } else {
      await api.post<SchoolClass>('/classes', { name, section: form.section.trim() })
    }
    reset()
    load()
  }

  const handleEdit = (schoolClass: SchoolClass) => {
    setEditingId(schoolClass.id)
    setForm({ name: schoolClass.name, section: schoolClass.section ?? '' })
    setShowForm(true)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    await api.del(`/classes/${deleteTarget.id}`)
    setDeleteTarget(null)
    load()
  }

  const studentCount = (className: string) =>
    students.filter((student) => student.className === className).length

  return (
    <div className="page">
      <div className="page-header row">
        <div>
          <p className="eyebrow">Academic Setup</p>
          <h1>Classes</h1>
          <p className="muted">Admin only: create and manage classes, sections, and student capacity.</p>
        </div>
        <button className="btn btn-primary" onClick={() => { reset(); setShowForm(true) }}>+ Add Class</button>
      </div>

      <Dialog
        open={showForm}
        title={editingId !== null ? 'Edit Class' : 'Add Class'}
        description="Set the official class name and optional section."
        onClose={reset}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={reset}>Cancel</button>
            <button type="submit" form="class-form" className="btn btn-primary">
              {editingId !== null ? 'Update Class' : 'Create Class'}
            </button>
          </>
        }
      >
        <form id="class-form" className="form-grid dialog-form" onSubmit={handleSubmit}>
          <label className="field"><span>Class Name</span><input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="e.g. Class 6" required /></label>
          <label className="field"><span>Section</span><input value={form.section} onChange={(event) => setForm({ ...form, section: event.target.value })} placeholder="e.g. A" /></label>
        </form>
      </Dialog>

      <div className="panel">
        <div className="panel-header"><h2>All Classes</h2><span className="muted small">{classes.length} class(es)</span></div>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Class</th><th>Section</th><th>Students</th><th>Actions</th></tr></thead>
            <tbody>
              {classes.length === 0 ? (
                <tr><td colSpan={4} className="empty">No classes have been added.</td></tr>
              ) : classes.map((schoolClass) => (
                <tr key={schoolClass.id}>
                  <td className="strong">{schoolClass.name}</td>
                  <td>{schoolClass.section || '-'}</td>
                  <td><span className="pill">{studentCount(schoolClass.name)} students</span></td>
                  <td className="actions">
                    <button className="btn btn-small btn-ghost" onClick={() => handleEdit(schoolClass)}>Edit</button>
                    <button className="btn btn-small btn-danger" onClick={() => setDeleteTarget(schoolClass)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Class"
        message={deleteTarget ? `Delete ${deleteTarget.name}? Existing student records will not be changed.` : ''}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  )
}
