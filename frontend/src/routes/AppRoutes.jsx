import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router'
import StudentDashboardPage from '../features/student/StudentDashboardPage'
import StudentSectionPlaceholder from '../features/student/StudentSectionPlaceholder'
import StudentAttendancePage from '../features/student/pages/StudentAttendancePage'
import StudentClassesPage from '../features/student/pages/StudentClassesPage'
import StudentDashboardLayout from '../layouts/StudentDashboardLayout'

function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-abes-bg p-6 text-abes-text">
      <div className="w-full max-w-md rounded-2xl border border-abes-border bg-abes-surface p-8 text-center shadow-xs">
        <p className="text-xs font-semibold tracking-wider text-abes-maroon uppercase">404</p>
        <h1 className="mt-2 text-xl font-semibold text-abes-navy">Page Not Found</h1>
        <p className="mt-2 text-sm text-abes-muted">
          The requested route does not exist in the Student Portal.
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
        <Route path="/student" element={<StudentDashboardLayout />}>
          <Route index element={<StudentDashboardPage />} />
          <Route path="attendance" element={<StudentAttendancePage />} />
          <Route path="classes" element={<StudentClassesPage />} />
          <Route
            path="calendar"
            element={
              <StudentSectionPlaceholder
                title="Calendar"
                description="Academic calendar and upcoming events will be implemented here."
              />
            }
          />
          <Route
            path="profile"
            element={
              <StudentSectionPlaceholder
                title="Profile"
                description="Student profile details and preferences will be implemented here."
              />
            }
          />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}
