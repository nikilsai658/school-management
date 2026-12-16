import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import ConfirmDialog from '../../components/ConfirmDialog'
import Dialog from '../../components/Dialog'
import { api } from '../../lib/api'
import type { EntityId, Subject } from '../../types'

const defaultSubjects: Subject[] = [
  { id: '1', name: 'Mathematics' },
  { id: '2', name: 'Science' },
  { id: '3', name: 'English' },
  { id: '4', name: 'History' },
  { id: '5', name: 'Computer Science' },
]

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [name, setName] = useState('')
  const [editingId, setEditingId] = useState<EntityId | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Subject | null>(null)

  const load = () => {
    api.get<Subject[]>('/subjects')
      .then((subjectList) => setSubjects(subjectList.length > 0 ? subjectList : defaultSubjects))
      .catch(() => setSubjects(defaultSubjects))
  }
  useEffect(() => { load() }, [])

  const reset = () => {
    setName('')
    setEditingId(null)
    setShowForm(false)
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const subjectName = name.trim()
    if (!subjectName) return
    const duplicate = subjects.some((subject) =>
      subject.name.toLowerCase() === subjectName.toLowerCase() &&
      subject.id !== editingId,
    )
    if (duplicate) return
    if (editingId !== null) {
      await api.put<Subject>(`/subjects/${editingId}`, { id: editingId, name: subjectName })
    } else {
      await api.post<Subject>('/subjects', { name: subjectName })
    }
    reset()
    load()
  }

  const handleEdit = (subject: Subject) => {
    setEditingId(subject.id)
    setName(subject.name)
    setShowForm(true)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    await api.del(`/subjects/${deleteTarget.id}`)
    setDeleteTarget(null)
    load()
  }

  return (
    <div className="page">
      <div className="page-header row">
        <div>
          <p className="eyebrow">Academic Setup</p>
          <h1>Subjects</h1>
          <p className="muted">Admin only: create subjects and maintain the academic curriculum.</p>
        </div>
        <button className="btn btn-primary" onClick={() => { reset(); setShowForm(true) }}>+ Add Subject</button>
      </div>

      <Dialog
        open={showForm}
        title={editingId !== null ? 'Edit Subject' : 'Add Subject'}
        description="Enter the official subject name used across marks and class mapping."
        onClose={reset}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={reset}>Cancel</button>
            <button type="submit" form="subject-form" className="btn btn-primary">
              {editingId !== null ? 'Update Subject' : 'Create Subject'}
            </button>
          </>
        }
      >
        <form id="subject-form" className="dialog-form" onSubmit={handleSubmit}>
          <label className="field full"><span>Subject Name</span><input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Social Science" required /></label>
        </form>
      </Dialog>

      <div className="panel">
        <div className="panel-header"><h2>All Subjects</h2><span className="muted small">{subjects.length} subject(s)</span></div>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Subject</th><th>Actions</th></tr></thead>
            <tbody>
              {subjects.length === 0 ? (
                <tr><td colSpan={2} className="empty">No subjects have been added.</td></tr>
              ) : subjects.map((subject) => (
                <tr key={subject.id}>
                  <td className="strong">{subject.name}</td>
                  <td className="actions">
                    <button className="btn btn-small btn-ghost" onClick={() => handleEdit(subject)}>Edit</button>
                    <button className="btn btn-small btn-danger" onClick={() => setDeleteTarget(subject)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Subject"
        message={deleteTarget ? `Delete ${deleteTarget.name}? Existing marks and mappings may reference this subject.` : ''}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  )
}
