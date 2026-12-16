import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import ConfirmDialog from '../../components/ConfirmDialog'
import Dialog from '../../components/Dialog'
import { api } from '../../lib/api'
import type { Announcement, EntityId } from '../../types'

const today = () => new Date().toISOString().slice(0, 10)
const empty = () => ({ title: '', message: '', date: today(), audience: 'All' })

export default function AnnouncementsPage() {
  const [items, setItems] = useState<Announcement[]>([])
  const [form, setForm] = useState(empty)
  const [editingId, setEditingId] = useState<EntityId | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Announcement | null>(null)

  const load = () => api.get<Announcement[]>('/announcements?_sort=date&_order=desc').then(setItems)
  useEffect(() => { load() }, [])

  const reset = () => {
    setForm(empty())
    setEditingId(null)
    setShowForm(false)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (editingId !== null) await api.put(`/announcements/${editingId}`, { ...form, id: editingId })
    else await api.post('/announcements', form)
    reset()
    load()
  }

  const handleEdit = (announcement: Announcement) => {
    setEditingId(announcement.id)
    setForm({
      title: announcement.title,
      message: announcement.message,
      date: announcement.date,
      audience: announcement.audience,
    })
    setShowForm(true)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    await api.del(`/announcements/${deleteTarget.id}`)
    setDeleteTarget(null)
    load()
  }

  const isEditing = editingId !== null

  return (
    <div className="page">
      <div className="page-header row">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Announcements</h1>
          <p className="muted">Post updates for students and staff.</p>
        </div>
        <button className="btn btn-primary" onClick={() => { reset(); setShowForm(true) }}>+ New Announcement</button>
      </div>

      <Dialog
        open={showForm}
        title={isEditing ? 'Edit Announcement' : 'New Announcement'}
        description="Write a clear update and choose the audience that should see it."
        onClose={reset}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={reset}>Cancel</button>
            <button type="submit" form="announcement-form" className="btn btn-primary">
              {isEditing ? 'Update Announcement' : 'Publish Announcement'}
            </button>
          </>
        }
      >
        <form id="announcement-form" className="form-grid dialog-form" onSubmit={handleSubmit}>
          <label className="field"><span>Title</span><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></label>
          <label className="field"><span>Date</span><input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></label>
          <label className="field">
            <span>Audience</span>
            <select value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value })}>
              <option>All</option>
              <option>Students</option>
              <option>Staff</option>
            </select>
          </label>
          <label className="field full"><span>Message</span><textarea rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required /></label>
        </form>
      </Dialog>

      <div className="panel">
        <div className="panel-header"><h2>All Announcements</h2></div>
        {items.length === 0 ? <p className="muted">No announcements yet.</p> : (
          <ul className="list">
            {items.map((announcement) => (
              <li key={announcement.id} className="list-item">
                <div>
                  <div className="list-title-row">
                    <span className="list-title">{announcement.title}</span>
                    <span className="pill">{announcement.audience}</span>
                  </div>
                  <div className="muted small">{announcement.message}</div>
                </div>
                <div className="list-meta-col">
                  <span className="muted small">{announcement.date}</span>
                  <div className="actions">
                    <button className="btn btn-small btn-ghost" onClick={() => handleEdit(announcement)}>Edit</button>
                    <button className="btn btn-small btn-danger" onClick={() => setDeleteTarget(announcement)}>Delete</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Announcement"
        message={deleteTarget ? `Delete “${deleteTarget.title}”?` : ''}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  )
}
