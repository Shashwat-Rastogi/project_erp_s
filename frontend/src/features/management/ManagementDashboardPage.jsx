import { useCallback, useState } from 'react'
import { LogOut, RefreshCw, ShieldCheck, UserPlus, Users, CalendarClock, ScrollText } from 'lucide-react'
import { useAuth } from '../auth/useAuth'
import {
  assignFacultyRequest,
  createUserRequest,
  getAuditLogsRequest,
  upsertTimetableRequest,
} from '../../services/adminService'

const TABS = [
  { id: 'users', label: 'User Provisioning', icon: UserPlus },
  { id: 'assignments', label: 'Faculty Assignments', icon: Users },
  { id: 'timetable', label: 'Timetable Admin', icon: CalendarClock },
  { id: 'audit', label: 'Audit Logs', icon: ScrollText },
]

export default function ManagementDashboardPage() {
  const { user, logout } = useAuth()
  const [activeTab, setActiveTab] = useState('users')
  const [statusMessage, setStatusMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [auditLogs, setAuditLogs] = useState([])
  const [loadingLogs, setLoadingLogs] = useState(false)

  const [userForm, setUserForm] = useState({
    email: '',
    password: '',
    role: 'STUDENT',
    fullName: '',
    rollNumber: '',
    section: 'CSE-XX',
    employeeCode: '',
    department: 'Computer Science & Engineering',
  })

  const [assignForm, setAssignForm] = useState({
    employeeCode: '',
    subjectCode: '25CS301',
    section: 'CSE-XX',
  })

  const [timetableForm, setTimetableForm] = useState({
    section: 'CSE-XX',
    dayOfWeek: 'Monday',
    periodNumber: 1,
    timeRange: '08.50-09.40',
    subjectCode: '25CS301',
    facultyName: '',
    room: 'KC-FF-402',
    type: 'THEORY',
  })

  const loadAuditLogs = useCallback(async () => {
    setLoadingLogs(true)
    try {
      const logs = await getAuditLogsRequest(50)
      setAuditLogs(logs)
      setErrorMessage('')
    } catch {
      setErrorMessage('Unable to fetch audit logs. Verify ADMIN session.')
    } finally {
      setLoadingLogs(false)
    }
  }, [])

  async function handleCreateUser(e) {
    e.preventDefault()
    setStatusMessage('')
    setErrorMessage('')
    try {
      const payload = {
        email: userForm.email,
        password: userForm.password,
        role: userForm.role,
        fullName: userForm.fullName,
        ...(userForm.role === 'STUDENT'
          ? { rollNumber: userForm.rollNumber, section: userForm.section }
          : {}),
        ...(userForm.role === 'FACULTY'
          ? { employeeCode: userForm.employeeCode, department: userForm.department }
          : {}),
      }
      const created = await createUserRequest(payload)
      setStatusMessage(`Provisioned ${created.role} account: ${created.email}`)
      setUserForm((prev) => ({ ...prev, email: '', password: '', fullName: '', rollNumber: '', employeeCode: '' }))
    } catch (err) {
      setErrorMessage(err?.response?.data?.message || 'Failed to provision user.')
    }
  }

  async function handleAssignFaculty(e) {
    e.preventDefault()
    setStatusMessage('')
    setErrorMessage('')
    try {
      await assignFacultyRequest(assignForm)
      setStatusMessage(
        `Assigned ${assignForm.employeeCode} to ${assignForm.subjectCode} (${assignForm.section})`
      )
    } catch (err) {
      setErrorMessage(err?.response?.data?.message || 'Failed to assign faculty.')
    }
  }

  async function handleUpsertTimetable(e) {
    e.preventDefault()
    setStatusMessage('')
    setErrorMessage('')
    try {
      await upsertTimetableRequest({
        ...timetableForm,
        periodNumber: Number(timetableForm.periodNumber),
      })
      setStatusMessage(
        `Updated ${timetableForm.section} ${timetableForm.dayOfWeek} P${timetableForm.periodNumber}`
      )
    } catch (err) {
      setErrorMessage(err?.response?.data?.message || 'Failed to update timetable slot.')
    }
  }

  return (
    <div className="min-h-screen bg-abes-bg text-abes-text">
      <header className="border-b border-abes-border bg-abes-surface px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-6 w-6 text-abes-maroon" />
            <div>
              <p className="text-xs font-semibold tracking-wider text-abes-maroon uppercase">
                ABES Engineering College — Management Portal
              </p>
              <h1 className="text-lg font-semibold text-abes-navy">
                Administration &amp; Audit Console
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-abes-muted">{user?.email || 'Admin'}</span>
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-abes-border px-3 py-1.5 text-xs font-medium hover:bg-abes-bg"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 p-6">
        <div className="flex flex-wrap gap-2">
          {TABS.map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id)
                  if (tab.id === 'audit') void loadAuditLogs()
                }}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-abes-maroon text-white'
                    : 'border border-abes-border bg-abes-surface text-abes-text hover:bg-abes-bg'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            )
          })}
        </div>

        {statusMessage && (
          <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            {statusMessage}
          </div>
        )}
        {errorMessage && (
          <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">
            {errorMessage}
          </div>
        )}

        {activeTab === 'users' && (
          <form
            onSubmit={handleCreateUser}
            className="grid gap-4 rounded-2xl border border-abes-border bg-abes-surface p-6 md:grid-cols-2"
          >
            <div>
              <label className="block text-xs font-semibold uppercase">Role</label>
              <select
                value={userForm.role}
                onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                className="mt-1 w-full rounded-xl border border-abes-border bg-abes-bg px-3 py-2 text-sm"
              >
                <option value="STUDENT">STUDENT</option>
                <option value="FACULTY">FACULTY</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase">Full Name</label>
              <input
                required
                value={userForm.fullName}
                onChange={(e) => setUserForm({ ...userForm, fullName: e.target.value })}
                className="mt-1 w-full rounded-xl border border-abes-border bg-abes-bg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase">Email</label>
              <input
                type="email"
                required
                value={userForm.email}
                onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                className="mt-1 w-full rounded-xl border border-abes-border bg-abes-bg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase">Initial Password</label>
              <input
                type="password"
                minLength={8}
                required
                value={userForm.password}
                onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                className="mt-1 w-full rounded-xl border border-abes-border bg-abes-bg px-3 py-2 text-sm"
              />
            </div>

            {userForm.role === 'STUDENT' && (
              <>
                <div>
                  <label className="block text-xs font-semibold uppercase">Roll Number</label>
                  <input
                    required
                    value={userForm.rollNumber}
                    onChange={(e) => setUserForm({ ...userForm, rollNumber: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-abes-border bg-abes-bg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase">Section</label>
                  <input
                    required
                    value={userForm.section}
                    onChange={(e) => setUserForm({ ...userForm, section: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-abes-border bg-abes-bg px-3 py-2 text-sm"
                  />
                </div>
              </>
            )}

            {userForm.role === 'FACULTY' && (
              <>
                <div>
                  <label className="block text-xs font-semibold uppercase">Employee Code</label>
                  <input
                    required
                    value={userForm.employeeCode}
                    onChange={(e) => setUserForm({ ...userForm, employeeCode: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-abes-border bg-abes-bg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase">Department</label>
                  <input
                    required
                    value={userForm.department}
                    onChange={(e) => setUserForm({ ...userForm, department: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-abes-border bg-abes-bg px-3 py-2 text-sm"
                  />
                </div>
              </>
            )}

            <div className="md:col-span-2">
              <button
                type="submit"
                className="rounded-xl bg-abes-maroon px-5 py-2.5 text-sm font-medium text-white hover:opacity-90"
              >
                Provision User
              </button>
            </div>
          </form>
        )}

        {activeTab === 'assignments' && (
          <form
            onSubmit={handleAssignFaculty}
            className="grid gap-4 rounded-2xl border border-abes-border bg-abes-surface p-6 md:grid-cols-3"
          >
            <div>
              <label className="block text-xs font-semibold uppercase">Employee Code</label>
              <input
                required
                placeholder="FAC-101"
                value={assignForm.employeeCode}
                onChange={(e) => setAssignForm({ ...assignForm, employeeCode: e.target.value })}
                className="mt-1 w-full rounded-xl border border-abes-border bg-abes-bg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase">Subject Code</label>
              <input
                required
                value={assignForm.subjectCode}
                onChange={(e) => setAssignForm({ ...assignForm, subjectCode: e.target.value })}
                className="mt-1 w-full rounded-xl border border-abes-border bg-abes-bg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase">Section</label>
              <input
                required
                value={assignForm.section}
                onChange={(e) => setAssignForm({ ...assignForm, section: e.target.value })}
                className="mt-1 w-full rounded-xl border border-abes-border bg-abes-bg px-3 py-2 text-sm"
              />
            </div>
            <div className="md:col-span-3">
              <button
                type="submit"
                className="rounded-xl bg-abes-maroon px-5 py-2.5 text-sm font-medium text-white hover:opacity-90"
              >
                Save Faculty Assignment
              </button>
            </div>
          </form>
        )}

        {activeTab === 'timetable' && (
          <form
            onSubmit={handleUpsertTimetable}
            className="grid gap-4 rounded-2xl border border-abes-border bg-abes-surface p-6 md:grid-cols-4"
          >
            <div>
              <label className="block text-xs font-semibold uppercase">Section</label>
              <input
                required
                value={timetableForm.section}
                onChange={(e) => setTimetableForm({ ...timetableForm, section: e.target.value })}
                className="mt-1 w-full rounded-xl border border-abes-border bg-abes-bg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase">Day</label>
              <select
                value={timetableForm.dayOfWeek}
                onChange={(e) => setTimetableForm({ ...timetableForm, dayOfWeek: e.target.value })}
                className="mt-1 w-full rounded-xl border border-abes-border bg-abes-bg px-3 py-2 text-sm"
              >
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase">Period</label>
              <input
                type="number"
                min={1}
                max={8}
                required
                value={timetableForm.periodNumber}
                onChange={(e) => setTimetableForm({ ...timetableForm, periodNumber: e.target.value })}
                className="mt-1 w-full rounded-xl border border-abes-border bg-abes-bg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase">Time Range</label>
              <input
                required
                value={timetableForm.timeRange}
                onChange={(e) => setTimetableForm({ ...timetableForm, timeRange: e.target.value })}
                className="mt-1 w-full rounded-xl border border-abes-border bg-abes-bg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase">Subject Code</label>
              <input
                required
                value={timetableForm.subjectCode}
                onChange={(e) => setTimetableForm({ ...timetableForm, subjectCode: e.target.value })}
                className="mt-1 w-full rounded-xl border border-abes-border bg-abes-bg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase">Faculty Name</label>
              <input
                required
                value={timetableForm.facultyName}
                onChange={(e) => setTimetableForm({ ...timetableForm, facultyName: e.target.value })}
                className="mt-1 w-full rounded-xl border border-abes-border bg-abes-bg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase">Room</label>
              <input
                required
                value={timetableForm.room}
                onChange={(e) => setTimetableForm({ ...timetableForm, room: e.target.value })}
                className="mt-1 w-full rounded-xl border border-abes-border bg-abes-bg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase">Type</label>
              <select
                value={timetableForm.type}
                onChange={(e) => setTimetableForm({ ...timetableForm, type: e.target.value })}
                className="mt-1 w-full rounded-xl border border-abes-border bg-abes-bg px-3 py-2 text-sm"
              >
                <option value="THEORY">THEORY</option>
                <option value="LAB">LAB</option>
                <option value="WORKSHOP">WORKSHOP</option>
              </select>
            </div>
            <div className="md:col-span-4">
              <button
                type="submit"
                className="rounded-xl bg-abes-maroon px-5 py-2.5 text-sm font-medium text-white hover:opacity-90"
              >
                Save Timetable Slot
              </button>
            </div>
          </form>
        )}

        {activeTab === 'audit' && (
          <div className="rounded-2xl border border-abes-border bg-abes-surface p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-abes-navy">Recent Audit Events</h2>
              <button
                type="button"
                onClick={() => void loadAuditLogs()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-abes-border px-3 py-1.5 text-xs font-medium hover:bg-abes-bg"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingLogs ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-abes-border text-abes-muted">
                    <th className="py-2 pr-3">Timestamp</th>
                    <th className="py-2 pr-3">Actor</th>
                    <th className="py-2 pr-3">Action</th>
                    <th className="py-2 pr-3">Resource</th>
                    <th className="py-2">Target ID</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="border-b border-abes-border/50">
                      <td className="py-2 pr-3 whitespace-nowrap">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="py-2 pr-3">
                        {log.actor?.email || 'system'} ({log.actor?.role || '—'})
                      </td>
                      <td className="py-2 pr-3 font-medium">{log.action}</td>
                      <td className="py-2 pr-3">{log.resource}</td>
                      <td className="py-2 font-mono">{log.resourceId}</td>
                    </tr>
                  ))}
                  {auditLogs.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-abes-muted">
                        No audit logs loaded.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
