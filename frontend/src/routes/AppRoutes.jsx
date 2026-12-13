import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router'
import LoginPage from '../features/auth/LoginPage'
import ProtectedRoute from '../features/auth/ProtectedRoute'
import FacultyDashboardPage from '../features/faculty/FacultyDashboardPage'
import FacultyAttendancePage from '../features/faculty/pages/FacultyAttendancePage'
import FacultyCalendarPage from '../features/faculty/pages/FacultyCalendarPage'
import FacultyClassesPage from '../features/faculty/pages/FacultyClassesPage'
import FacultyMarksPage from '../features/faculty/pages/FacultyMarksPage'
import FacultyProfilePage from '../features/faculty/pages/FacultyProfilePage'
import FacultyStudentsPage from '../features/faculty/pages/FacultyStudentsPage'
import ManagementDashboardPage from '../features/management/ManagementDashboardPage'
import StudentDashboardPage from '../features/student/StudentDashboardPage'
import StudentAttendancePage from '../features/student/pages/StudentAttendancePage'
import StudentCalendarPage from '../features/student/pages/StudentCalendarPage'
import StudentClassesPage from '../features/student/pages/StudentClassesPage'
import StudentProfilePage from '../features/student/pages/StudentProfilePage'
import StudentResultsPage from '../features/student/pages/StudentResultsPage'
import FacultyDashboardLayout from '../layouts/FacultyDashboardLayout'
import StudentDashboardLayout from '../layouts/StudentDashboardLayout'

function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-abes-bg p-6 text-abes-text">
      <div className="w-full max-w-md rounded-2xl border border-abes-border bg-abes-surface p-8 text-center shadow-xs">
        <p className="text-xs font-semibold tracking-wider text-abes-maroon uppercase">404</p>
        <h1 className="mt-2 text-xl font-semibold text-abes-navy">Page Not Found</h1>
        <p className="mt-2 text-sm text-abes-muted">
          The requested route does not exist in the College ERP Portal.
        </p>
        <Link
          to="/student"
          className="mt-6 inline-flex items-center justify-center rounded-xl bg-abes-maroon px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          Back to Overview
        </Link>
      </div>
    </div>
  )
}

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/student" replace />} />
        <Route path="/login" element={<LoginPage />} />

        <Route
          path="/student"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
              <StudentDashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<StudentDashboardPage />} />
          <Route path="attendance" element={<StudentAttendancePage />} />
          <Route path="classes" element={<StudentClassesPage />} />
          <Route path="results" element={<StudentResultsPage />} />
          <Route path="calendar" element={<StudentCalendarPage />} />
          <Route path="profile" element={<StudentProfilePage />} />
        </Route>

        <Route
          path="/faculty"
          element={
            <ProtectedRoute allowedRoles={['FACULTY']}>
              <FacultyDashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<FacultyDashboardPage />} />
          <Route path="classes" element={<FacultyClassesPage />} />
          <Route path="attendance" element={<FacultyAttendancePage />} />
          <Route path="marks" element={<FacultyMarksPage />} />
          <Route path="students" element={<FacultyStudentsPage />} />
          <Route path="calendar" element={<FacultyCalendarPage />} />
          <Route path="profile" element={<FacultyProfilePage />} />
        </Route>

        <Route
          path="/management"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <ManagementDashboardPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}
