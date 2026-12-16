import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import ConfirmDialog from '../../components/ConfirmDialog'
import Dialog from '../../components/Dialog'
import { api } from '../../lib/api'
import type { AttendanceRecord, AttendanceStatus, EntityId, Student } from '../../types'

const today = () => new Date().toISOString().slice(0, 10)
const empty = () => ({ studentId: '', date: today(), status: 'Present' as AttendanceStatus })

export default function AttendancePage() {
  const [students, setStudents] = useState<Student[]>([])
  const [records, setRecords] = useState<AttendanceRecord[]>([])
  const [filterStudent, setFilterStudent] = useState<string>('all')
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterDate, setFilterDate] = useState('')
  const [form, setForm] = useState(empty)
  const [editingId, setEditingId] = useState<EntityId | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<AttendanceRecord | null>(null)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const pageSize = 20

  const load = () => {
    setError('')
    Promise.all([
      api.get<Student[]>('/students'),
      api.get<AttendanceRecord[]>('/attendance'),
    ]).then(([s, a]) => {
      setStudents(s)
      setRecords([...a].sort((left, right) => right.date.localeCompare(left.date)))
    }).catch(() => {
      setError('Could not load attendance records. Make sure json-server is running on port 3500.')
    })
  }
  useEffect(() => {
    let active = true
    Promise.all([
      api.get<Student[]>('/students'),
      api.get<AttendanceRecord[]>('/attendance'),
    ]).then(([s, a]) => {
      if (!active) return
      setStudents(s)
      setRecords([...a].sort((left, right) => right.date.localeCompare(left.date)))
    }).catch(() => {
      if (active) setError('Could not load attendance records. Make sure json-server is running on port 3500.')
    })
    return () => { active = false }
  }, [])

  const reset = () => {
    setForm(empty())
    setEditingId(null)
    setShowForm(false)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const payload = { studentId: Number(form.studentId), date: form.date, status: form.status }
    if (editingId !== null) {
      await api.put(`/attendance/${editingId}`, { ...payload, id: editingId })
    } else {
      await api.post('/attendance', payload)
    }
    reset()
    load()
  }

  const handleEdit = (record: AttendanceRecord) => {
    setEditingId(record.id)
    setForm({ studentId: String(record.studentId), date: record.date, status: record.status })
    setShowForm(true)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    await api.del(`/attendance/${deleteTarget.id}`)
    setDeleteTarget(null)
    load()
  }

  const nameOf = (id: number) => students.find((s) => Number(s.id) === id)?.name || `Student #${id}`
  const rollOf = (id: number) => students.find((s) => Number(s.id) === id)?.rollNo || ''
  const normalizedSearch = search.trim().toLowerCase()
  const filtered = records.filter((record) => {
    if (filterStudent !== 'all' && record.studentId !== Number(filterStudent)) return false
    if (filterStatus !== 'all' && record.status !== filterStatus) return false
    if (filterDate && record.date !== filterDate) return false
    if (normalizedSearch) {
      const name = nameOf(record.studentId).toLowerCase()
      const roll = rollOf(record.studentId).toLowerCase()
      if (!name.includes(normalizedSearch) && !roll.includes(normalizedSearch) && !record.date.includes(normalizedSearch)) return false
    }
    return true
  })
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageRecords = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)
  const isEditing = editingId !== null

  return (
    <div className="page">
      <div className="page-header row">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Attendance</h1>
          <p className="muted">Record and manage daily attendance.</p>
        </div>
        <button className="btn btn-primary" onClick={() => { reset(); setShowForm(true) }}>+ Mark Attendance</button>
      </div>

      <Dialog
        open={showForm}
        title={isEditing ? 'Edit Attendance' : 'Mark Attendance'}
        description="Choose a student, date, and attendance status."
        onClose={reset}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={reset}>Cancel</button>
            <button type="submit" form="attendance-form" className="btn btn-primary">
              {isEditing ? 'Update Record' : 'Save Attendance'}
            </button>
          </>
        }
      >
        <form id="attendance-form" className="form-grid dialog-form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Student</span>
            <select value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} required>
              <option value="">Select student</option>
              {students.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.rollNo})</option>)}
            </select>
          </label>
          <label className="field"><span>Date</span><input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></label>
          <label className="field">
            <span>Status</span>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as AttendanceStatus })}>
              <option>Present</option>
              <option>Absent</option>
              <option>Late</option>
              <option>Half Day</option>
            </select>
          </label>
        </form>
      </Dialog>

      {error && <div className="error-banner">{error}</div>}

      <div className="panel">
        <div className="panel-header row">
          <h2>Attendance Records</h2>
          <div className="attendance-filter-row">
            <label className="field attendance-search">
              <span>Search</span>
              <input
                type="search"
                value={search}
                onChange={(event) => { setSearch(event.target.value); setPage(1) }}
                placeholder="Name, roll number, or date"
              />
            </label>
            <label className="field inline-filter">
              <span>Student</span>
              <select value={filterStudent} onChange={(event) => { setFilterStudent(event.target.value); setPage(1) }}>
                <option value="all">All students</option>
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.rollNo} - {student.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field inline-filter">
              <span>Status</span>
              <select value={filterStatus} onChange={(event) => { setFilterStatus(event.target.value); setPage(1) }}>
                <option value="all">All statuses</option>
                <option value="Present">Present</option>
                <option value="Absent">Absent</option>
                <option value="Late">Late</option>
                <option value="Half Day">Half Day</option>
              </select>
            </label>
            <label className="field inline-filter">
              <span>Date</span>
              <input type="date" value={filterDate} onChange={(event) => { setFilterDate(event.target.value); setPage(1) }} />
            </label>
            {(search || filterStudent !== 'all' || filterStatus !== 'all' || filterDate) && (
              <button
                type="button"
                className="btn btn-ghost btn-small"
                onClick={() => {
                  setSearch('')
                  setFilterStudent('all')
                  setFilterStatus('all')
                  setFilterDate('')
                  setPage(1)
                }}
              >
                Clear
              </button>
            )}
          </div>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Date</th><th>Roll</th><th>Student</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {pageRecords.length === 0 ? <tr><td colSpan={5} className="empty">No matching attendance records.</td></tr> :
                pageRecords.map((record) => (
                  <tr key={record.id}>
                    <td>{record.date}</td>
                    <td>{rollOf(record.studentId)}</td>
                    <td className="strong">{nameOf(record.studentId)}</td>
                    <td><span className={`status-pill ${record.status === 'Half Day' ? 'status-half-day' : `status-${record.status.toLowerCase()}`}`}>{record.status}</span></td>
                    <td className="actions">
                      <button className="btn btn-small btn-ghost" onClick={() => handleEdit(record)}>Edit</button>
                      <button className="btn btn-small btn-danger" onClick={() => setDeleteTarget(record)}>Delete</button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        {filtered.length > 0 && (
          <div className="pagination-row">
            <span className="muted small">
              Showing {(safePage - 1) * pageSize + 1}-{Math.min(safePage * pageSize, filtered.length)} of {filtered.length}
            </span>
            <div className="pagination-controls">
              <button
                type="button"
                className="btn btn-ghost btn-small"
                disabled={safePage === 1}
                onClick={() => setPage(safePage - 1)}
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, index) => index + 1)
                .filter((number) => number === 1 || number === totalPages || Math.abs(number - safePage) <= 1)
                .map((number, index, visiblePages) => (
                  <span className="pagination-item" key={number}>
                    {index > 0 && number - visiblePages[index - 1] > 1 && <span className="pagination-ellipsis">…</span>}
                    <button
                      type="button"
                      className={`btn btn-small ${number === safePage ? 'btn-primary' : 'btn-ghost'}`}
                      onClick={() => setPage(number)}
                    >
                      {number}
                    </button>
                  </span>
                ))}
              <button
                type="button"
                className="btn btn-ghost btn-small"
                disabled={safePage === totalPages}
                onClick={() => setPage(safePage + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Attendance"
        message={deleteTarget ? `Delete the ${deleteTarget.date} attendance record for ${nameOf(deleteTarget.studentId)}?` : ''}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  )
}
