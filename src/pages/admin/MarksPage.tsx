import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../../lib/api'
import type { Mark, Student } from '../../types'

export default function MarksPage() {
  const navigate = useNavigate()
  const [students, setStudents] = useState<Student[]>([])
  const [marks, setMarks] = useState<Mark[]>([])
  const [studentSearch, setStudentSearch] = useState('')
  const [filterClass, setFilterClass] = useState('all')
  const [studentPage, setStudentPage] = useState(1)
  const studentPageSize = 20

  useEffect(() => {
    Promise.all([
      api.get<Student[]>('/students'),
      api.get<Mark[]>('/marks'),
    ]).then(([studentList, markList]) => {
      setStudents(studentList)
      setMarks(markList)
    })
  }, [])

  const pct = (mark: Mark) => Math.round((mark.marksObtained / mark.totalMarks) * 100)
  const classes = [...new Set(students.map((student) => student.className))]
    .sort((left, right) => left.localeCompare(right, undefined, { numeric: true }))
  const normalizedSearch = studentSearch.trim().toLowerCase()
  const filteredStudents = students
    .filter((student) => filterClass === 'all' || student.className === filterClass)
    .filter((student) =>
      !normalizedSearch ||
      student.name.toLowerCase().includes(normalizedSearch) ||
      student.rollNo.toLowerCase().includes(normalizedSearch),
    )
    .sort((left, right) =>
      left.className.localeCompare(right.className, undefined, { numeric: true }) ||
      Number(left.rollNo) - Number(right.rollNo) ||
      left.name.localeCompare(right.name),
    )
  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / studentPageSize))
  const safePage = Math.min(studentPage, totalPages)
  const pagedStudents = filteredStudents.slice(
    (safePage - 1) * studentPageSize,
    safePage * studentPageSize,
  )

  return (
    <div className="page">
      <div className="page-header row">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Student Marks</h1>
          <p className="muted">Select a student to view or manage marks on the dedicated marks page.</p>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header row">
          <div>
            <h2>Students</h2>
            <p className="muted small">Search by name or roll number and filter by class.</p>
          </div>
          <div className="attendance-filter-row">
            <label className="field attendance-search">
              <span>Search</span>
              <input
                type="search"
                value={studentSearch}
                onChange={(event) => { setStudentSearch(event.target.value); setStudentPage(1) }}
                placeholder="Name or roll number"
              />
            </label>
            <label className="field inline-filter">
              <span>Class</span>
              <select value={filterClass} onChange={(event) => { setFilterClass(event.target.value); setStudentPage(1) }}>
                <option value="all">All classes</option>
                {classes.map((className) => <option key={className} value={className}>{className}</option>)}
              </select>
            </label>
            {(studentSearch || filterClass !== 'all') && (
              <button
                type="button"
                className="btn btn-ghost btn-small"
                onClick={() => { setStudentSearch(''); setFilterClass('all'); setStudentPage(1) }}
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Roll</th><th>Student</th><th>Class</th><th>Exam Records</th><th>Average</th><th>Action</th></tr></thead>
            <tbody>
              {pagedStudents.length === 0 ? (
                <tr><td colSpan={6} className="empty">No matching students.</td></tr>
              ) : pagedStudents.map((student) => {
                const studentMarks = marks.filter((mark) => mark.studentId === Number(student.id))
                const average = studentMarks.length
                  ? Math.round(studentMarks.reduce((sum, mark) => sum + pct(mark), 0) / studentMarks.length)
                  : null
                return (
                  <tr key={student.id}>
                    <td>{student.rollNo}</td>
                    <td className="strong">{student.name}</td>
                    <td><span className="pill">{student.className}</span></td>
                    <td>{studentMarks.length}</td>
                    <td>{average === null ? '-' : `${average}%`}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-small btn-primary"
                        onClick={() => navigate(`/admin/marks/${student.id}`)}
                      >
                        Open Marks
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {filteredStudents.length > 0 && (
          <div className="pagination-row">
            <span className="muted small">
              Showing {(safePage - 1) * studentPageSize + 1}-{Math.min(safePage * studentPageSize, filteredStudents.length)} of {filteredStudents.length}
            </span>
            <div className="pagination-controls">
              <button type="button" className="btn btn-ghost btn-small" disabled={safePage === 1} onClick={() => setStudentPage(safePage - 1)}>Previous</button>
              {Array.from({ length: totalPages }, (_, index) => index + 1)
                .filter((number) => number === 1 || number === totalPages || Math.abs(number - safePage) <= 1)
                .map((number, index, visiblePages) => (
                  <span className="pagination-item" key={number}>
                    {index > 0 && number - visiblePages[index - 1] > 1 && <span className="pagination-ellipsis">…</span>}
                    <button type="button" className={`btn btn-small ${number === safePage ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setStudentPage(number)}>{number}</button>
                  </span>
                ))}
              <button type="button" className="btn btn-ghost btn-small" disabled={safePage === totalPages} onClick={() => setStudentPage(safePage + 1)}>Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
