import { useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { SCHOOL_NAME } from '../lib/constants'
import { homePathFor } from '../lib/roles'
import schoolLogo from '../assets/schoollogo.png'

export default function LoginPage() {
  const { login, user } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) {
    return <Navigate to={homePathFor(user.role)} replace />
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const loggedIn = await login(username.trim(), password)
      if (loggedIn) {
        navigate(homePathFor(loggedIn.role), { replace: true })
      } else {
        setError('Invalid username or password.')
      }
    } catch {
      setError('Could not reach the server. Make sure json-server is running on port 3500.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <img className="brand-mark large brand-logo" src={schoolLogo} alt="Shanthinikethan School logo" />
          <div className="login-school-brand">SchoolHub</div>
          <h1>{SCHOOL_NAME}</h1>
          <p className="muted">Sign in to manage or view your school information.</p>
        </div>

        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Username</span>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. admin"
              autoComplete="username"
              required
            />
          </label>
          <label className="field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              autoComplete="current-password"
              required
            />
          </label>
          {error && <div className="error-banner">{error}</div>}
          <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
            {busy ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  )
}


