import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import ConfirmDialog from '../../components/ConfirmDialog'
import Dialog from '../../components/Dialog'
import { api } from '../../lib/api'
import type { EntityId, Holiday } from '../../types'

const today = () => new Date().toISOString().slice(0, 10)
const empty = () => ({
  title: '',
  date: today(),
  endDate: today(),
  type: 'Holiday' as Holiday['type'],
  description: '',
})

export default function HolidaysPage() {
  const [holidays, setHolidays] = useState<Holiday[]>([])
  const [form, setForm] = useState(empty)
  const [editingId, setEditingId] = useState<EntityId | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Holiday | null>(null)
  useEffect(() => {
    let active = true
    api.get<Holiday[]>('/holidays?_sort=date&_order=asc').then((items) => { if (active) setHolidays(items) })
    return () => { active = false }
  }, [])

  const reset = () => {
    setForm(empty())
    setEditingId(null)
    setShowForm(false)
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (form.endDate < form.date) {
      return
    }
    if (editingId !== null) {
      await api.put(`/holidays/${editingId}`, { ...form, id: editingId })
    } else {
      await api.post('/holidays', form)
    }
    reset()
    api.get<Holiday[]>('/holidays?_sort=date&_order=asc').then(setHolidays)
  }

  const handleEdit = (holiday: Holiday) => {
    setEditingId(holiday.id)
    setForm({
      title: holiday.title,
      date: holiday.date,
      endDate: holiday.endDate,
      type: holiday.type,
      description: holiday.description,
    })
    setShowForm(true)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    await api.del(`/holidays/${deleteTarget.id}`)
    setDeleteTarget(null)
    api.get<Holiday[]>('/holidays?_sort=date&_order=asc').then(setHolidays)
  }

  return (
    <div className="page">
      <div className="page-header row">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Holiday Calendar</h1>
          <p className="muted">Manage holidays, examination periods, and school events.</p>
        </div>
        <button className="btn btn-primary" onClick={() => { reset(); setShowForm(true) }}>+ Add Calendar Event</button>
      </div>

      <Dialog
        open={showForm}
        title={editingId !== null ? 'Edit Calendar Event' : 'Add Calendar Event'}
        description="Set the event name, date range, and category."
        onClose={reset}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={reset}>Cancel</button>
            <button type="submit" form="holiday-form" className="btn btn-primary">
              {editingId !== null ? 'Update Event' : 'Save Event'}
            </button>
          </>
        }
      >
        <form id="holiday-form" className="form-grid dialog-form" onSubmit={handleSubmit}>
          <label className="field full"><span>Event Name</span><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></label>
          <label className="field"><span>Start Date</span><input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></label>
          <label className="field"><span>End Date</span><input type="date" min={form.date} value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} required /></label>
          <label className="field full">
            <span>Category</span>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as Holiday['type'] })}>
              <option>Holiday</option>
              <option>Exam</option>
              <option>School Event</option>
            </select>
          </label>
          <label className="field full"><span>Description</span><textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required /></label>
        </form>
      </Dialog>

      <div className="panel">
        <div className="panel-header"><h2>Upcoming and Recorded Events</h2></div>
        {holidays.length === 0 ? <p className="muted">No calendar events yet.</p> : (
          <ul className="list">
            {holidays.map((holiday) => (
              <li key={holiday.id} className="list-item">
                <div>
                  <div className="list-title-row">
                    <span className="list-title">{holiday.title}</span>
                    <span className={`calendar-tag tag-${holiday.type.toLowerCase().replace(' ', '-')}`}>{holiday.type}</span>
                  </div>
                  <div className="muted small">{holiday.description}</div>
                </div>
                <div className="list-meta-col">
                  <span className="muted small">{holiday.date === holiday.endDate ? holiday.date : `${holiday.date} to ${holiday.endDate}`}</span>
                  <div className="actions">
                    <button className="btn btn-small btn-ghost" onClick={() => handleEdit(holiday)}>Edit</button>
                    <button className="btn btn-small btn-danger" onClick={() => setDeleteTarget(holiday)}>Delete</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Calendar Event"
        message={deleteTarget ? `Delete ${deleteTarget.title}?` : ''}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  )
}
