import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import AdminDashboard from './pages/admin/AdminDashboard'
import StudentsPage from './pages/admin/StudentsPage'
import AttendancePage from './pages/admin/AttendancePage'
import MarksPage from './pages/admin/MarksPage'
import AnnouncementsPage from './pages/admin/AnnouncementsPage'
import TeachersPage from './pages/admin/TeachersPage'
import ClassSubjectsPage from './pages/admin/ClassSubjectsPage'
import TeacherDashboard from './pages/teacher/TeacherDashboard'
import TeacherAttendancePage from './pages/teacher/TeacherAttendancePage'
import TeacherScoresPage from './pages/teacher/TeacherScoresPage'
import TeacherAnnouncementsPage from './pages/teacher/TeacherAnnouncementsPage'
import StudentDashboard from './pages/student/StudentDashboard'
import MyAttendancePage from './pages/student/MyAttendancePage'
import MyMarksPage from './pages/student/MyMarksPage'
import ProgressReportPage from './pages/student/ProgressReportPage'
import AnnouncementsFeed from './pages/student/AnnouncementsFeed'
import HolidayCalendarPage from './pages/student/HolidayCalendarPage'
import HolidaysPage from './pages/admin/HolidaysPage'
import StudentMarksPage from './pages/admin/StudentMarksPage'
import TeacherClassSubjectsPage from './pages/teacher/TeacherClassSubjectsPage'
import ClassesPage from './pages/admin/ClassesPage'
import SubjectsPage from './pages/admin/SubjectsPage'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/admin"
            element={
              <ProtectedRoute role="admin">
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="students" element={<StudentsPage />} />
            <Route path="classes" element={<ClassesPage />} />
            <Route path="subjects" element={<SubjectsPage />} />
            <Route path="attendance" element={<AttendancePage />} />
            <Route path="marks" element={<MarksPage />} />
            <Route path="marks/:studentId" element={<StudentMarksPage />} />
            <Route path="teachers" element={<TeachersPage />} />
            <Route path="class-subjects" element={<ClassSubjectsPage />} />
            <Route path="announcements" element={<AnnouncementsPage />} />
            <Route path="holidays" element={<HolidaysPage />} />
          </Route>

          <Route
            path="/teacher"
            element={
              <ProtectedRoute role="teacher">
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<TeacherDashboard />} />
            <Route path="attendance" element={<TeacherAttendancePage />} />
            <Route path="scores" element={<TeacherScoresPage />} />
            <Route path="classes/:className" element={<TeacherClassSubjectsPage />} />
            <Route path="announcements" element={<TeacherAnnouncementsPage />} />
          </Route>

          <Route
            path="/student"
            element={
              <ProtectedRoute role="student">
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<StudentDashboard />} />
            <Route path="attendance" element={<MyAttendancePage />} />
            <Route path="marks" element={<MyMarksPage />} />
            <Route path="report" element={<ProgressReportPage />} />
            <Route path="calendar" element={<HolidayCalendarPage />} />
            <Route path="announcements" element={<AnnouncementsFeed />} />
          </Route>

          <Route path="*" element={<LandingPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

