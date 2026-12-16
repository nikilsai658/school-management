import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import ConfirmDialog from '../../components/ConfirmDialog'
import Dialog from '../../components/Dialog'
import { api } from '../../lib/api'
import type { EntityId, SchoolClass, Subject, User } from '../../types'

interface TeacherForm {
  name: string
  email: string
  username: string
  password: string
  subjectIds: number[]
  classNames: string[]
}

const empty: TeacherForm = { name: '', email: '', username: '', password: '', subjectIds: [], classNames: [] }

export default function TeachersPage() {
  const [teachers, setTeachers] = useState<User[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [classes, setClasses] = useState<SchoolClass[]>([])
  const [form, setForm] = useState<TeacherForm>(empty)
  const [editingId, setEditingId] = useState<EntityId | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null)
  const [error, setError] = useState('')
  const [subjectSearch, setSubjectSearch] = useState('')
  const [classSearch, setClassSearch] = useState('')

  const load = () => {
    Promise.all([
      api.get<User[]>('/users?role=teacher'),
      api.get<Subject[]>('/subjects'),
      api.get<SchoolClass[]>('/classes?_sort=name&_order=asc'),
    ]).then(([users, subs, classList]) => {
      setTeachers(users)
      setSubjects(subs)
      setClasses(classList)
    })
  }

  useEffect(() => { load() }, [])

  const reset = () => {
    setForm(empty)
    setEditingId(null)
    setShowForm(false)
    setError('')
    setSubjectSearch('')
    setClassSearch('')
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (form.subjectIds.length === 0) {
      setError('Select at least one subject for this teacher.')
      return
    }
    if (form.classNames.length === 0) {
      setError('Select at least one class for morning attendance.')
      return
    }
    const payload = { ...form, role: 'teacher' as const }
    if (editingId !== null) await api.put<User>(`/users/${editingId}`, { ...payload, id: editingId })
    else await api.post<User>('/users', payload)
    reset()
    load()
  }

  const handleEdit = (teacher: User) => {
    setForm({
      name: teacher.name,
      email: teacher.email || '',
      username: teacher.username,
      password: teacher.password,
      subjectIds: teacher.subjectIds || [],
      classNames: teacher.classNames || [],
    })
    setEditingId(teacher.id)
    setError('')
    setShowForm(true)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    await api.del(`/users/${deleteTarget.id}`)
    setDeleteTarget(null)
    load()
  }

  const toggleItem = (key: 'subjectIds' | 'classNames', value: EntityId) => {
    setForm((current) => {
      const values = current[key]
      const exists = key === 'subjectIds'
        ? (values as number[]).includes(Number(value))
        : (values as string[]).includes(String(value))
      const next = exists
        ? values.filter((item) => (key === 'subjectIds' ? Number(item) !== Number(value) : String(item) !== String(value)))
        : [...values, key === 'subjectIds' ? Number(value) : String(value)]
      return { ...current, [key]: next } as TeacherForm
    })
  }

  const subjectNames = (ids?: number[]) => {
    if (!ids || ids.length === 0) return <span className="muted small">No subjects assigned</span>
    return ids.map((id) => (
      <span className="pill pill-subject" key={id}>{subjects.find((s) => Number(s.id) === id)?.name || `Subject #${id}`}</span>
    ))
  }

  const isEditing = editingId !== null
  const classOrder = ['Nursery', 'LKG', 'UKG', 'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5']
  const orderedClasses = [...classes].sort((left, right) => {
    const leftIndex = classOrder.indexOf(left.name)
    const rightIndex = classOrder.indexOf(right.name)
    return (leftIndex === -1 ? 999 : leftIndex) - (rightIndex === -1 ? 999 : rightIndex)
  })
  const visibleSubjects = subjects.filter((subject) =>
    subject.name.toLowerCase().includes(subjectSearch.trim().toLowerCase()),
  )
  const visibleClasses = orderedClasses.filter((schoolClass) =>
    schoolClass.name.toLowerCase().includes(classSearch.trim().toLowerCase()),
  )
  const selectAllSubjects = () => setForm((current) => ({
    ...current,
    subjectIds: subjects.map((subject) => Number(subject.id)),
  }))
  const clearSubjects = () => setForm((current) => ({ ...current, subjectIds: [] }))
  const selectAllClasses = () => setForm((current) => ({
    ...current,
    classNames: orderedClasses.map((schoolClass) => schoolClass.name),
  }))
  const clearClasses = () => setForm((current) => ({ ...current, classNames: [] }))

  return (
    <div className="page">
      <div className="page-header row">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Teachers</h1>
          <p className="muted">Create teacher accounts, assign subjects, and set the class for morning attendance.</p>
        </div>
        <button className="btn btn-primary" onClick={() => { reset(); setShowForm(true) }}>+ Add Teacher</button>
      </div>

      <Dialog
        open={showForm}
        title={isEditing ? 'Edit Teacher' : 'Add Teacher'}
        description="Subjects control score access; classes control which attendance the teacher can update."
        onClose={reset}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={reset}>Cancel</button>
            <button type="submit" form="teacher-form" className="btn btn-primary">
              {isEditing ? 'Update Teacher' : 'Create Teacher'}
            </button>
          </>
        }
      >
        <form id="teacher-form" className="form-grid dialog-form" onSubmit={handleSubmit}>
          <label className="field"><span>Full Name</span><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
          <label className="field"><span>Email</span><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
          <label className="field"><span>Username</span><input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required /></label>
          <label className="field"><span>Password</span><input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></label>
          <div className="field full">
            <div className="assignment-heading">
              <div>
                <span>Assigned Subjects</span>
                <small>{form.subjectIds.length} selected</small>
              </div>
              <div className="assignment-actions">
                <button type="button" className="btn btn-small btn-ghost" onClick={selectAllSubjects}>Select All</button>
                <button type="button" className="btn btn-small btn-ghost" onClick={clearSubjects}>Clear</button>
              </div>
            </div>
            <div className="assignment-search">
              <input
                type="search"
                value={subjectSearch}
                onChange={(event) => setSubjectSearch(event.target.value)}
                placeholder="Search subjects"
              />
            </div>
            <div className="assignment-list">
              {visibleSubjects.length === 0 ? (
                <div className="assignment-empty">No subjects found.</div>
              ) : visibleSubjects.map((subject) => {
                const selected = form.subjectIds.includes(Number(subject.id))
                return (
                  <label className={`assignment-item ${selected ? 'selected' : ''}`} key={subject.id}>
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleItem('subjectIds', subject.id)}
                    />
                    <span className="assignment-item-name">{subject.name}</span>
                    <span className="assignment-check">{selected ? 'Selected' : 'Select'}</span>
                  </label>
                )
              })}
            </div>
          </div>
          <div className="field full">
            <div className="assignment-heading">
              <div>
                <span>Assigned Classes</span>
                <small>{form.classNames.length} selected</small>
              </div>
              <div className="assignment-actions">
                <button type="button" className="btn btn-small btn-ghost" onClick={selectAllClasses}>Select All</button>
                <button type="button" className="btn btn-small btn-ghost" onClick={clearClasses}>Clear</button>
              </div>
            </div>
            <div className="assignment-search">
              <input
                type="search"
                value={classSearch}
                onChange={(event) => setClassSearch(event.target.value)}
                placeholder="Search classes"
              />
            </div>
            <div className="assignment-list">
              {visibleClasses.length === 0 ? (
                <div className="assignment-empty">No classes found.</div>
              ) : visibleClasses.map((schoolClass) => {
                const selected = form.classNames.includes(schoolClass.name)
                return (
                  <label className={`assignment-item ${selected ? 'selected' : ''}`} key={schoolClass.id}>
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleItem('classNames', schoolClass.name)}
                    />
                    <span className="assignment-item-name">{schoolClass.name}</span>
                    <span className="assignment-check">{selected ? 'Selected' : 'Select'}</span>
                  </label>
                )
              })}
            </div>
          </div>
          {error && <div className="error-banner full">{error}</div>}
        </form>
      </Dialog>

      <div className="panel">
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Name</th><th>Email</th><th>Username</th><th>Assigned Subjects</th><th>Assigned Classes</th><th>Actions</th></tr></thead>
            <tbody>
              {teachers.length === 0 ? <tr><td colSpan={6} className="empty">No teachers yet.</td></tr> :
                teachers.map((teacher) => (
                  <tr key={teacher.id}>
                    <td className="strong">{teacher.name}</td>
                    <td>{teacher.email}</td>
                    <td><code>{teacher.username}</code></td>
                    <td><div className="pill-row">{subjectNames(teacher.subjectIds)}</div></td>
                    <td><div className="pill-row">{teacher.classNames?.length ? teacher.classNames.map((className) => <span className="pill" key={className}>{className}</span>) : <span className="muted small">No classes assigned</span>}</div></td>
                    <td className="actions">
                      <button className="btn btn-small btn-ghost" onClick={() => handleEdit(teacher)}>Edit</button>
                      <button className="btn btn-small btn-danger" onClick={() => setDeleteTarget(teacher)}>Delete</button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Teacher"
        message={deleteTarget ? `Delete ${deleteTarget.name}'s teacher account?` : ''}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  )
}
