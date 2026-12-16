import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { SCHOOL_NAME } from '../lib/constants'
import schoolLogo from '../assets/schoollogo.png'

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    'nav-link' + (isActive ? ' active' : '')

  return (
    <div className="app-shell">
      <aside className={`sidebar${mobileNavOpen ? ' sidebar-open' : ''}`}>
        <div className="brand">
          <img className="brand-mark brand-logo" src={schoolLogo} alt="Shanthinikethan School logo" />
          <div>
            <div className="brand-name">{SCHOOL_NAME}</div>
            <div className="brand-sub">Management System</div>
          </div>
          <button
            className="mobile-nav-toggle"
            type="button"
            aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileNavOpen}
            aria-controls="primary-navigation"
            onClick={() => setMobileNavOpen((open) => !open)}
          >
            <span className="mobile-nav-icon" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </button>
        </div>

        <nav
          className={`nav${mobileNavOpen ? ' nav-open' : ''}`}
          id="primary-navigation"
          aria-label="Primary navigation"
          onClick={() => setMobileNavOpen(false)}
        >
          {user?.role === 'admin' ? (
            <>
              <NavLink to="/admin" end className={linkClass}>Dashboard</NavLink>
              <NavLink to="/admin/students" className={linkClass}>Students</NavLink>
              <NavLink to="/admin/classes" className={linkClass}>Classes</NavLink>
              <NavLink to="/admin/subjects" className={linkClass}>Subjects</NavLink>
              <NavLink to="/admin/attendance" className={linkClass}>Attendance</NavLink>
              <NavLink to="/admin/marks" className={linkClass}>Marks</NavLink>
              <NavLink to="/admin/teachers" className={linkClass}>Teachers</NavLink>
              <NavLink to="/admin/class-subjects" className={linkClass}>Class Subjects</NavLink>
              <NavLink to="/admin/announcements" className={linkClass}>Announcements</NavLink>
              <NavLink to="/admin/holidays" className={linkClass}>Holiday Calendar</NavLink>
            </>
          ) : user?.role === 'teacher' ? (
            <>
              <NavLink to="/teacher" end className={linkClass}>Dashboard</NavLink>
              <NavLink to="/teacher/attendance" className={linkClass}>Morning Attendance</NavLink>
              <NavLink to="/teacher/scores" className={linkClass}>Student Scores</NavLink>
              <NavLink to="/teacher/announcements" className={linkClass}>Announcements</NavLink>
            </>
          ) : (
            <>
              <NavLink to="/student" end className={linkClass}>Dashboard</NavLink>
              <NavLink to="/student/attendance" className={linkClass}>My Attendance</NavLink>
              <NavLink to="/student/marks" className={linkClass}>Mark Sheet</NavLink>
              <NavLink to="/student/report" className={linkClass}>Progress Report</NavLink>
              <NavLink to="/student/calendar" className={linkClass}>Holiday Calendar</NavLink>
              <NavLink to="/student/announcements" className={linkClass}>Announcements</NavLink>
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="user-pill">
            <div className="avatar">{user?.name?.charAt(0) || 'U'}</div>
            <div className="user-meta">
              <div className="user-name">{user?.name}</div>
              <div className="user-role">{user?.role}</div>
            </div>
          </div>
          <button className="btn btn-ghost btn-small" onClick={handleLogout}>Logout</button>
        </div>
      </aside>

      <main className="main">
        <Outlet />
      </main>
    </div>
  )
}

