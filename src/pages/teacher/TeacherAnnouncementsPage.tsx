import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import type { Announcement } from '../../types'

export default function TeacherAnnouncementsPage() {
  const [items, setItems] = useState<Announcement[]>([])

  useEffect(() => {
    api.get<Announcement[]>('/announcements?_sort=date&_order=desc').then(setItems)
  }, [])

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Teacher Portal</p>
          <h1>Announcements</h1>
          <p className="muted">Latest updates from the school.</p>
        </div>
      </div>

      <div className="panel">
        {items.length === 0 ? <p className="muted">No announcements right now.</p> : (
          <ul className="list">
            {items.map((a) => (
              <li key={a.id} className="list-item">
                <div>
                  <div className="list-title-row">
                    <span className="list-title">{a.title}</span>
                    <span className="pill">{a.audience}</span>
                  </div>
                  <div className="muted" style={{ marginTop: 6 }}>{a.message}</div>
                </div>
                <div className="list-meta">{a.date}</div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
