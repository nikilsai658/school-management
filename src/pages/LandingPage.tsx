import { Link } from 'react-router-dom'
import { SCHOOL_NAME } from '../lib/constants'
import schoolLogo from '../assets/schoollogo.png'

function ShieldIcon() {
  return (
    <svg className="lp-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  )
}

function BookIcon() {
  return (
    <svg className="lp-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5V5.5Z" />
      <path d="M4 21.5A2.5 2.5 0 0 1 6.5 19H20" />
      <path d="M9 7h7M9 11h5" />
    </svg>
  )
}

function GraduationIcon() {
  return (
    <svg className="lp-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m2 9 10-5 10 5-10 5L2 9Z" />
      <path d="M6 11.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5" />
      <path d="M22 9v6" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg className="lp-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12 4 4L19 6" />
    </svg>
  )
}

function ArrowIcon() {
  return (
    <svg className="lp-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

const icons = {
  admin: ShieldIcon,
  teacher: BookIcon,
  student: GraduationIcon,
}

const features = [
  {
    key: 'admin' as const,
    label: 'Administration',
    title: 'Every record, under control',
    text: 'Keep student profiles, teacher accounts, class-subject mappings, and notices organized in one workspace.',
    points: ['Class-subject mapping', 'Teacher class assignment', 'Attendance and marks'],
  },
  {
    key: 'teacher' as const,
    label: 'Teaching',
    title: 'Update only what you own',
    text: 'Teachers take morning attendance for their class and update scores only for assigned subjects.',
    points: ['Morning attendance', 'Assigned-subject access', 'Class-based score editing'],
  },
  {
    key: 'student' as const,
    label: 'Students',
    title: 'Progress made easy to read',
    text: 'Students get a personal view of results, attendance, marks, announcements, and a printable progress report.',
    points: ['Personal dashboard', 'Marks & attendance', 'Progress report'],
  },
]

const steps = [
  { number: '01', title: 'Sign in with your role', text: 'Admin, teacher, or student credentials open a workspace built for that role.' },
  { number: '02', title: 'Work with relevant data', text: 'Admins assign subjects, teachers update scores, and students review their records.' },
  { number: '03', title: 'Track progress clearly', text: 'Charts, tables, and reports turn daily entries into an easy-to-read snapshot.' },
]

const roles = [
  {
    title: 'Admin',
    subtitle: 'Full access',
    tone: 'indigo',
    icon: 'admin' as const,
    items: ['Students & teachers', 'Class subject mapping', 'Attendance & marks'],
  },
  {
    title: 'Teacher',
    subtitle: 'Assigned subjects',
    tone: 'sky',
    icon: 'teacher' as const,
    items: ['Student scores', 'Add & edit marks', 'School updates'],
  },
  {
    title: 'Student',
    subtitle: 'Own records only',
    tone: 'emerald',
    icon: 'student' as const,
    items: ['Results & marks', 'Attendance', 'Progress report'],
  },
]

const highlights = [
  { value: '3', label: 'Focused dashboards' },
  { value: '5', label: 'Core subjects' },
  { value: '15', label: 'Score entries' },
  { value: '1', label: 'Shared source of truth' },
]

const trustItems = ['Secure role access', 'Live academic records', 'Role-based dashboards']

export default function LandingPage() {
  return (
    <div className="lp-root">
      <div className="lp-announcement">
        <span className="lp-announcement-dot" />
        Configured for {SCHOOL_NAME}
        <Link to="/login">Open dashboard <ArrowIcon /></Link>
      </div>

      <header className="lp-nav">
        <div className="lp-container lp-nav-inner">
          <Link to="/" className="lp-logo">
            <img className="lp-logo-mark lp-brand-logo" src={schoolLogo} alt="Shanthinikethan School logo" />
            <span className="lp-logo-text">
              <b>{SCHOOL_NAME}</b>
              <small>SchoolHub Management</small>
            </span>
          </Link>
          <nav className="lp-nav-links">
            <a href="#features">Features</a>
            <a href="#workflow">How it works</a>
            <a href="#roles">Roles</a>
            <Link to="/login" className="btn btn-primary btn-small">Login</Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="lp-hero">
          <div className="lp-container lp-hero-grid">
            <div className="lp-hero-copy">
              <span className="lp-badge"><span className="lp-pulse" /> A complete school workspace</span>
              <h1>Everything at <span>{SCHOOL_NAME}</span>, in one place.</h1>
              <p className="lp-lead">
                Manage attendance, scores, teacher assignments, and student progress from a clean,
                role-aware dashboard designed for everyday school work.
              </p>
              <div className="lp-hero-actions">
                <Link to="/login" className="btn btn-primary btn-large">Login to dashboard <ArrowIcon /></Link>
                <a href="#workflow" className="btn btn-outline btn-large">See how it works</a>
              </div>
              <div className="lp-trust">
                {trustItems.map((item) => (
                  <span key={item}><CheckIcon /> {item}</span>
                ))}
              </div>
            </div>

            <div className="lp-dashboard" aria-hidden="true">
              <div className="lp-window">
                <div className="lp-window-bar">
                  <div className="lp-window-dots"><i /><i /><i /></div>
                  <div className="lp-window-url">schoolhub / {SCHOOL_NAME}</div>
                  <div className="lp-window-avatar">AD</div>
                </div>
                <div className="lp-window-body">
                  <aside className="lp-window-side">
                    <img className="lp-mini-logo lp-brand-logo" src={schoolLogo} alt="" />
                    <span className="lp-window-nav active">Overview</span>
                    <span className="lp-window-nav">Students</span>
                    <span className="lp-window-nav">Teachers</span>
                    <span className="lp-window-nav">Marks</span>
                    <span className="lp-window-nav">Reports</span>
                  </aside>
                  <div className="lp-window-main">
                    <div className="lp-window-head">
                      <div><small>Good morning, Administrator</small><b>Academic overview</b></div>
                      <span>Midterm 2026</span>
                    </div>
                    <div className="lp-window-stats">
                      <div><small>Students</small><b>3</b><em>+2 this term</em></div>
                      <div><small>Attendance</small><b>92%</b><em>Up 4%</em></div>
                      <div><small>Avg. score</small><b>84%</b><em>Top class</em></div>
                    </div>
                    <div className="lp-window-chart">
                      <div className="lp-chart-head"><span>Subject performance</span><small>Last 5 terms</small></div>
                      <div className="lp-bars">
                        <i style={{ height: '42%' }} /><i style={{ height: '64%' }} /><i style={{ height: '51%' }} />
                        <i style={{ height: '78%' }} /><i style={{ height: '68%' }} /><i style={{ height: '88%' }} />
                        <i style={{ height: '72%' }} />
                      </div>
                    </div>
                    <div className="lp-window-table">
                      <div className="lp-table-row header"><span>Student</span><span>Subject</span><span>Score</span></div>
                      <div className="lp-table-row"><span>Alice Johnson</span><span>Mathematics</span><b>88%</b></div>
                      <div className="lp-table-row"><span>Bob Smith</span><span>Science</span><b>68%</b></div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="lp-float lp-float-top">
                <span className="lp-float-icon">+</span>
                <div><b>Marks updated</b><small>Mathematics · Alice</small></div>
              </div>
              <div className="lp-float lp-float-bottom">
                <span className="lp-float-icon green"><CheckIcon /></span>
                <div><b>Report ready</b><small>Midterm 2026</small></div>
              </div>
            </div>
          </div>
        </section>

        <section className="lp-highlights">
          <div className="lp-container lp-highlights-grid">
            {highlights.map((item) => (
              <div key={item.label}><b>{item.value}</b><span>{item.label}</span></div>
            ))}
          </div>
        </section>

        <section className="lp-section" id="features">
          <div className="lp-container">
            <div className="lp-section-head">
              <span className="lp-kicker">Built for every role</span>
              <h2>A focused experience for each part of your school.</h2>
              <p>Each dashboard shows only the tools and information that matter to that user.</p>
            </div>
            <div className="lp-feature-grid">
              {features.map((feature) => {
                const Icon = icons[feature.key]
                return (
                  <article className="lp-feature-card" key={feature.title}>
                    <div className={`lp-feature-icon ${feature.key}`}><Icon /></div>
                    <span className="lp-feature-label">{feature.label}</span>
                    <h3>{feature.title}</h3>
                    <p>{feature.text}</p>
                    <ul>
                      {feature.points.map((point) => <li key={point}><CheckIcon /> {point}</li>)}
                    </ul>
                  </article>
                )
              })}
            </div>
          </div>
        </section>

        <section className="lp-section lp-workflow" id="workflow">
          <div className="lp-container">
            <div className="lp-section-head">
              <span className="lp-kicker">How it works</span>
              <h2>From login to insight in three simple steps.</h2>
              <p>A straightforward flow that keeps daily school administration moving.</p>
            </div>
            <div className="lp-steps">
              {steps.map((step) => (
                <article className="lp-step" key={step.number}>
                  <span className="lp-step-number">{step.number}</span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="lp-section" id="roles">
          <div className="lp-container">
            <div className="lp-section-head">
              <span className="lp-kicker">Role-based access</span>
              <h2>Right information, right person.</h2>
              <p>Clear boundaries keep records organized and easy to maintain.</p>
            </div>
            <div className="lp-role-grid">
              {roles.map((role) => {
                const Icon = icons[role.icon]
                return (
                  <article className={`lp-role-card ${role.tone}`} key={role.title}>
                    <div className="lp-role-icon"><Icon /></div>
                    <div className="lp-role-title">
                      <h3>{role.title}</h3>
                      <span>{role.subtitle}</span>
                    </div>
                    <ul>
                      {role.items.map((item) => <li key={item}><CheckIcon /> {item}</li>)}
                    </ul>
                  </article>
                )
              })}
            </div>
          </div>
        </section>

        <section className="lp-cta">
          <div className="lp-container lp-cta-inner">
            <div>
              <span className="lp-kicker light">Ready when you are</span>
              <h2>Explore the {SCHOOL_NAME} dashboard.</h2>
              <p>Use your assigned account to access the secure role-based dashboard.</p>
            </div>
            <Link to="/login" className="btn btn-large lp-cta-button">Login now <ArrowIcon /></Link>
          </div>
        </section>
      </main>

      <footer className="lp-footer">
        <div className="lp-container lp-footer-grid">
          <div className="lp-footer-brand">
            <div className="lp-logo">
              <span className="lp-logo-text"><b>{SCHOOL_NAME}</b><small>SchoolHub Management</small></span>
            </div>
            <p>A professional school management workspace for academic records, attendance, scores, and progress reporting.</p>
          </div>
          <div>
            <h4>Explore</h4>
            <a href="#features">Features</a>
            <a href="#workflow">How it works</a>
            <a href="#roles">Roles</a>
          </div>
          <div>
            <h4>Access</h4>
            <Link to="/login">Admin login</Link>
            <Link to="/login">Teacher login</Link>
            <Link to="/login">Student login</Link>
          </div>
          <div>
            <h4>Technology</h4>
            <span>React + TypeScript</span>
            <span>json-server data store</span>
            <span>Role-based views</span>
          </div>
        </div>
        <div className="lp-container lp-footer-bottom">© {new Date().getFullYear()} {SCHOOL_NAME}. All rights reserved.</div>
      </footer>
    </div>
  )
}
