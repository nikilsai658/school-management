import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import type { Holiday } from '../../types'

const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export default function HolidayCalendarPage() {
  const [holidays, setHolidays] = useState<Holiday[]>([])
  const [viewDate, setViewDate] = useState(() => new Date())

  useEffect(() => {
    api.get<Holiday[]>('/holidays?_sort=date&_order=asc').then(setHolidays)
  }, [])

  const year = viewDate.getFullYear()
  const month = viewDate.getMonth()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstDay = new Date(year, month, 1).getDay()

  const holidayOnDay = (day: number) => {
    const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    return holidays.filter((holiday) => date >= holiday.date && date <= holiday.endDate)
  }

  const monthStart = `${year}-${String(month + 1).padStart(2, '0')}-01`
  const monthEnd = `${year}-${String(month + 1).padStart(2, '0')}-${String(daysInMonth).padStart(2, '0')}`
  const monthEvents = holidays.filter((holiday) => holiday.date <= monthEnd && holiday.endDate >= monthStart)

  const changeMonth = (offset: number) => setViewDate(new Date(year, month + offset, 1))

  return (
    <div className="page">
      <div className="page-header row">
        <div>
          <p className="eyebrow">Student Portal</p>
          <h1>Holiday Calendar</h1>
          <p className="muted">View school holidays, examination periods, and events.</p>
        </div>
        <div className="calendar-nav">
          <button className="btn btn-ghost" type="button" onClick={() => changeMonth(-1)}>Previous</button>
          <button className="btn btn-ghost" type="button" onClick={() => setViewDate(new Date())}>Today</button>
          <button className="btn btn-ghost" type="button" onClick={() => changeMonth(1)}>Next</button>
        </div>
      </div>

      <div className="calendar-layout">
        <div className="panel calendar-panel">
          <div className="calendar-title">{monthNames[month]} {year}</div>
          <div className="calendar-grid calendar-weekdays">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => <div key={day}>{day}</div>)}
          </div>
          <div className="calendar-grid calendar-days">
            {Array.from({ length: firstDay }, (_, index) => <div className="calendar-day empty-day" key={`empty-${index}`} />)}
            {Array.from({ length: daysInMonth }, (_, index) => {
              const day = index + 1
              const events = holidayOnDay(day)
              const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
              const isToday = date === new Date().toISOString().slice(0, 10)
              return (
                <div className={`calendar-day ${isToday ? 'today' : ''}`} key={day}>
                  <span className="calendar-day-number">{day}</span>
                  {events.map((event) => (
                    <span className={`calendar-event event-${event.type.toLowerCase().replace(' ', '-')}`} key={event.id} title={event.description}>
                      {event.title}
                    </span>
                  ))}
                </div>
              )
            })}
          </div>
        </div>

        <div className="panel calendar-events">
          <div className="panel-header"><h2>Events this month</h2></div>
          {monthEvents.length === 0 ? <p className="muted">No holidays or exams this month.</p> : (
            <ul className="calendar-event-list">
              {monthEvents.map((event) => (
                <li key={event.id}>
                  <span className={`calendar-tag tag-${event.type.toLowerCase().replace(' ', '-')}`}>{event.type}</span>
                  <strong>{event.title}</strong>
                  <small>{event.date === event.endDate ? event.date : `${event.date} to ${event.endDate}`}</small>
                  <p>{event.description}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
