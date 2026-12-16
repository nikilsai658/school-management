import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import ConfirmDialog from '../../components/ConfirmDialog'
import Dialog from '../../components/Dialog'
import { api } from '../../lib/api'
import type { ClassSubjectMap, EntityId, SchoolClass, Student, Subject } from '../../types'

interface MappingForm {
  className: string
  subjectIds: number[]
}

const empty: MappingForm = { className: '', subjectIds: [] }

const classOrder = ['Nursery', 'LKG', 'UKG', 'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5']

export default function ClassSubjectsPage() {
  const [students, setStudents] = useState<Student[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [mappings, setMappings] = useState<ClassSubjectMap[]>([])
  const [classes, setClasses] = useState<SchoolClass[]>([])
  const [form, setForm] = useState<MappingForm>(empty)
  const [editingId, setEditingId] = useState<EntityId | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<ClassSubjectMap | null>(null)
  const [error, setError] = useState('')
  const [classSearch, setClassSearch] = useState('')
  const [subjectSearch, setSubjectSearch] = useState('')

  const load = () => {
    Promise.all([
      api.get<Student[]>('/students'),
      api.get<Subject[]>('/subjects'),
      api.get<ClassSubjectMap[]>('/classSubjects'),
      api.get<SchoolClass[]>('/classes'),
    ]).then(([s, sub, map, cls]) => {
      const subjectIds = sub.map((subject) => Number(subject.id))
      setStudents(s)
      setSubjects(sub)
      setClasses([...cls].sort((left, right) => {
        const leftIndex = classOrder.indexOf(left.name)
        const rightIndex = classOrder.indexOf(right.name)
        return (leftIndex === -1 ? 999 : leftIndex) - (rightIndex === -1 ? 999 : rightIndex)
      }))
      setMappings(map.map((mapping) => ({
        ...mapping,
        subjectIds: mapping.subjectIds.filter((id) => subjectIds.includes(Number(id))),
      })))
    })
  }

  useEffect(() => { load() }, [])

  const reset = () => {
    setForm(empty)
    setEditingId(null)
    setError('')
    setShowForm(false)
    setSubjectSearch('')
  }

  const openFor = (className: string) => {
    const mapping = mappings.find((item) => item.className === className)
    setForm({ className, subjectIds: mapping?.subjectIds ?? [] })
    setEditingId(mapping?.id ?? null)
    setError('')
    setShowForm(true)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.className) {
      setError('Select a class.')
      return
    }
    if (form.subjectIds.length === 0) {
      setError('Select at least one subject for this class.')
      return
    }

    const payload = { className: form.className, subjectIds: form.subjectIds }
    if (editingId !== null) await api.put(`/classSubjects/${editingId}`, { ...payload, id: editingId })
    else await api.post('/classSubjects', payload)
    reset()
    load()
  }

  const handleClear = async () => {
    if (!deleteTarget) return
    await api.del(`/classSubjects/${deleteTarget.id}`)
    setDeleteTarget(null)
    load()
  }

  const handleMapAllClasses = async () => {
    const subjectIds = subjects.map((subject) => Number(subject.id))
    if (subjectIds.length === 0) {
      setError('Add subjects before creating class mappings.')
      return
    }
    for (const schoolClass of classes) {
      const existing = mappings.find((mapping) => mapping.className === schoolClass.name)
      if (existing) {
        await api.put(`/classSubjects/${existing.id}`, {
          ...existing,
          className: schoolClass.name,
          subjectIds,
        })
      } else {
        await api.post('/classSubjects', {
          className: schoolClass.name,
          subjectIds,
        })
      }
    }
    setError('')
    load()
  }

  const toggleSubject = (id: EntityId) => {
    const numericId = Number(id)
    setForm((current) => ({
      ...current,
      subjectIds: current.subjectIds.includes(numericId)
        ? current.subjectIds.filter((subjectId) => subjectId !== numericId)
        : [...current.subjectIds, numericId],
    }))
  }

  const mappingFor = (className: string) => mappings.find((mapping) => mapping.className === className)
  const subjectName = (id: number) => subjects.find((subject) => Number(subject.id) === id)?.name || `Subject #${id}`
  const isEditing = editingId !== null
  const visibleClasses = classes.filter((schoolClass) =>
    schoolClass.name.toLowerCase().includes(classSearch.trim().toLowerCase()),
  )
  const visibleSubjects = subjects.filter((subject) =>
    subject.name.toLowerCase().includes(subjectSearch.trim().toLowerCase()),
  )
  const mappedClassCount = classes.filter((schoolClass) =>
    mappings.some((mapping) => mapping.className === schoolClass.name && mapping.subjectIds.length > 0),
  ).length

  return (
    <div className="page">
      <div className="page-header row">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Class Subjects</h1>
          <p className="muted">Admin only: map subjects to each class; every student in that class uses the same subject list.</p>
        </div>
        <div className="form-actions">
          <button
            className="btn btn-ghost"
            disabled={classes.length === 0 || subjects.length === 0}
            onClick={handleMapAllClasses}
          >
            Map All Classes
          </button>
          <button
            className="btn btn-primary"
            disabled={classes.length === 0}
            onClick={() => classes.length > 0 && openFor(classes[0].name)}
          >
            + Edit Mapping
          </button>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="stats-grid mapping-stats">
        <div className="stat-card"><span className="stat-label">Total Classes</span><div className="stat-value">{classes.length}</div></div>
        <div className="stat-card"><span className="stat-label">Mapped Classes</span><div className="stat-value">{mappedClassCount}</div></div>
        <div className="stat-card"><span className="stat-label">Available Subjects</span><div className="stat-value">{subjects.length}</div></div>
      </div>

      <div className="panel">
        <div className="panel-header row">
          <div>
            <h2>Class Mapping</h2>
            <p className="muted small">Edit the subject list assigned to each class.</p>
          </div>
          <label className="field attendance-search">
            <span>Search Classes</span>
            <input
              type="search"
              value={classSearch}
              onChange={(event) => setClassSearch(event.target.value)}
              placeholder="Name or class"
            />
          </label>
        </div>
        {classes.length === 0 ? (
          <p className="muted">Add students to create a class mapping.</p>
        ) : visibleClasses.length === 0 ? (
          <p className="muted">No classes match this search.</p>
        ) : (
          <div className="class-map-grid">
            {visibleClasses.map((schoolClass) => {
              const className = schoolClass.name
              const mapping = mappingFor(className)
              const studentCount = students.filter((student) => student.className === className).length
              return (
                <article className="class-map-card" key={className}>
                  <div className="class-map-card-head">
                    <div>
                      <span className="eyebrow">Class</span>
                      <h3>{className}</h3>
                    </div>
                    <div className="mapping-card-meta">
                      <span className="pill">{studentCount} students</span>
                      <span className={`mapping-status ${mapping ? 'mapped' : ''}`}>
                        {mapping ? 'Mapped' : 'Not mapped'}
                      </span>
                    </div>
                  </div>
                  <div className="mapping-subject-count">
                    {mapping?.subjectIds.length || 0} of {subjects.length} subjects assigned
                  </div>
                  <div className="class-map-subjects">
                    {mapping && mapping.subjectIds.length > 0
                      ? mapping.subjectIds.map((id) => <span className="pill pill-subject" key={id}>{subjectName(id)}</span>)
                      : <span className="muted small">No subjects mapped yet</span>}
                  </div>
                  <div className="actions">
                    <button className="btn btn-small btn-ghost" onClick={() => openFor(className)}>
                      {mapping ? 'Edit' : 'Map Subjects'}
                    </button>
                    {mapping && (
                      <button className="btn btn-small btn-danger" onClick={() => setDeleteTarget(mapping)}>Clear</button>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>

      <Dialog
        open={showForm}
        title={isEditing ? `Edit Subjects for ${form.className}` : `Map Subjects for ${form.className}`}
        description="These subjects become available to every student in the selected class."
        onClose={reset}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={reset}>Cancel</button>
            <button type="submit" form="class-subject-form" className="btn btn-primary">
              {isEditing ? 'Update Mapping' : 'Save Mapping'}
            </button>
          </>
        }
      >
        <form id="class-subject-form" className="dialog-form" onSubmit={handleSubmit}>
          <label className="field full">
            <span>Class</span>
            <select value={form.className} onChange={(e) => setForm({ ...form, className: e.target.value })} disabled required>
              {classes.map((schoolClass) => (
                <option key={schoolClass.id} value={schoolClass.name}>{schoolClass.name}</option>
              ))}
            </select>
          </label>
          <div className="field full">
            <div className="assignment-heading">
              <div>
                <span>Subjects for this class</span>
                <small>{form.subjectIds.length} selected</small>
              </div>
              <div className="assignment-actions">
                <button type="button" className="btn btn-small btn-ghost" onClick={() => setForm((current) => ({ ...current, subjectIds: subjects.map((subject) => Number(subject.id)) }))}>Select All</button>
                <button type="button" className="btn btn-small btn-ghost" onClick={() => setForm((current) => ({ ...current, subjectIds: [] }))}>Clear</button>
              </div>
            </div>
            <div className="assignment-search">
              <input type="search" value={subjectSearch} onChange={(event) => setSubjectSearch(event.target.value)} placeholder="Search subjects" />
            </div>
            <div className="assignment-list">
              {visibleSubjects.map((subject) => {
                const selected = form.subjectIds.includes(Number(subject.id))
                return (
                <label className={`assignment-item ${selected ? 'selected' : ''}`} key={subject.id}>
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => toggleSubject(subject.id)}
                  />
                  <span className="assignment-item-name">{subject.name}</span>
                  <span className="assignment-check">{selected ? 'Selected' : 'Select'}</span>
                </label>
                )
              })}
              {visibleSubjects.length === 0 && <div className="assignment-empty">No subjects found.</div>}
            </div>
          </div>
          {error && <div className="error-banner full">{error}</div>}
        </form>
      </Dialog>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Clear Class Subjects"
        message={deleteTarget ? `Clear the subject mapping for class ${deleteTarget.className}?` : ''}
        confirmLabel="Clear Mapping"
        onConfirm={handleClear}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  )
}
