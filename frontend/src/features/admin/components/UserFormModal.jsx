import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { isAdminLocalMockMode } from '../../../services/adminService'
import AdminModal from './AdminModal'

const MOCK_ROLES = ['SUPER_ADMIN', 'DEPARTMENT_ADMIN', 'FACULTY', 'STUDENT']
const LIVE_ROLES = ['STUDENT', 'FACULTY', 'DEPARTMENT_ADMIN', 'SUPER_ADMIN', 'ADMIN']
const DEPT_SCOPE_PATTERN = /^[A-Za-z0-9_-]{2,32}$/

function extractApiError(err, fallback) {
  const msg = err?.response?.data?.message
  if (Array.isArray(msg)) return msg.join(' • ')
  if (typeof msg === 'string' && msg.trim()) return msg
  if (typeof err?.message === 'string' && err.message.trim()) return err.message
  return fallback
}

function LiveCreateUserModal({ onClose, onSubmit }) {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'STUDENT',
    rollNumber: '',
    section: '',
    labGroup: '',
    electiveCode: '',
    semester: '',
    session: '',
    classroom: '',
    employeeCode: '',
    department: '',
    departmentScope: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const updateField = (key, value) => {
    setError('')
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const fullName = form.fullName.trim()
    const email = form.email.trim().toLowerCase()
    const password = form.password

    if (fullName.length < 2 || fullName.length > 120) {
      setError('Full name must be between 2 and 120 characters.')
      return
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid institutional email address.')
      return
    }
    if (password.length < 8 || password.length > 128) {
      setError('Password must be between 8 and 128 characters.')
      return
    }

    const payload = {
      email,
      password,
      role: form.role,
      fullName,
    }

    if (form.role === 'STUDENT') {
      const rollNumber = form.rollNumber.trim()
      if (!rollNumber) {
        setError('Roll number is required for STUDENT accounts.')
        return
      }
      payload.rollNumber = rollNumber
      if (form.section.trim()) payload.section = form.section.trim()
      if (form.labGroup.trim()) payload.labGroup = form.labGroup.trim()
      if (form.electiveCode.trim()) payload.electiveCode = form.electiveCode.trim()
      if (form.semester.trim()) payload.semester = form.semester.trim()
      if (form.session.trim()) payload.session = form.session.trim()
      if (form.classroom.trim()) payload.classroom = form.classroom.trim()
    } else if (form.role === 'FACULTY') {
      const employeeCode = form.employeeCode.trim()
      if (!employeeCode) {
        setError('Employee code is required for FACULTY accounts.')
        return
      }
      payload.employeeCode = employeeCode
      if (form.department.trim()) payload.department = form.department.trim()
    } else if (form.role === 'DEPARTMENT_ADMIN') {
      const scope = form.departmentScope.trim().toUpperCase()
      if (!DEPT_SCOPE_PATTERN.test(scope)) {
        setError('Department scope must be 2–32 letters, numbers, underscores, or hyphens (e.g. CSE, ECE).')
        return
      }
      payload.departmentScope = scope
    }

    setSubmitting(true)
    try {
      await onSubmit(payload)
      onClose()
    } catch (err) {
      setError(extractApiError(err, 'Unable to create user account.'))
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass =
    'w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none'
  const labelClass = 'mb-1 block text-xs font-semibold text-abes-muted uppercase'

  return (
    <AdminModal
      title="Create User Account"
      subtitle="Provisions a real authentication account hashed with Argon2id and logged to the audit trail."
      onClose={onClose}
      maxWidthClass="max-w-xl"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-md border border-abes-border bg-abes-bg px-4 py-2 text-xs font-semibold text-abes-navy hover:bg-abes-surface disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="admin-user-form"
            disabled={submitting}
            className="rounded-md bg-abes-maroon px-4 py-2 text-xs font-semibold text-white hover:bg-abes-maroon/90 disabled:opacity-50"
          >
            {submitting ? 'Creating...' : 'Create User'}
          </button>
        </>
      }
    >
      <form id="admin-user-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-md border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-800/60 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="create-user-fullname" className={labelClass}>
              Full Name *
            </label>
            <input
              id="create-user-fullname"
              type="text"
              required
              minLength={2}
              maxLength={120}
              value={form.fullName}
              onChange={(e) => updateField('fullName', e.target.value)}
              placeholder="e.g. Dr. Anjali Sharma"
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="create-user-email" className={labelClass}>
              Institutional Email *
            </label>
            <input
              id="create-user-email"
              type="email"
              required
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="name@abes.ac.in"
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="create-user-password" className={labelClass}>
              Initial Password *
            </label>
            <div className="relative">
              <input
                id="create-user-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                maxLength={128}
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => updateField('password', e.target.value)}
                placeholder="Minimum 8 characters"
                className={`${inputClass} pr-10`}
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-abes-muted hover:text-abes-navy"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="create-user-role" className={labelClass}>
              Role *
            </label>
            <select
              id="create-user-role"
              value={form.role}
              onChange={(e) => updateField('role', e.target.value)}
              className={inputClass}
            >
              {LIVE_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          {form.role === 'DEPARTMENT_ADMIN' && (
            <div className="sm:col-span-2">
              <label htmlFor="create-user-dept-scope" className={labelClass}>
                Department Scope *
              </label>
              <input
                id="create-user-dept-scope"
                type="text"
                required
                maxLength={32}
                value={form.departmentScope}
                onChange={(e) => updateField('departmentScope', e.target.value)}
                placeholder="e.g. CSE, ECE, IT"
                className={inputClass}
              />
              <p className="mt-1 text-[11px] text-abes-muted">
                2–32 alphanumeric, underscore, or hyphen characters. Normalized to uppercase.
              </p>
            </div>
          )}

          {form.role === 'FACULTY' && (
            <>
              <div>
                <label htmlFor="create-user-emp-code" className={labelClass}>
                  Employee Code *
                </label>
                <input
                  id="create-user-emp-code"
                  type="text"
                  required
                  maxLength={32}
                  value={form.employeeCode}
                  onChange={(e) => updateField('employeeCode', e.target.value)}
                  placeholder="e.g. FAC-201"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="create-user-department" className={labelClass}>
                  Department
                </label>
                <input
                  id="create-user-department"
                  type="text"
                  maxLength={120}
                  value={form.department}
                  onChange={(e) => updateField('department', e.target.value)}
                  placeholder="Computer Science & Engineering"
                  className={inputClass}
                />
              </div>
            </>
          )}

          {form.role === 'STUDENT' && (
            <>
              <div>
                <label htmlFor="create-user-roll" className={labelClass}>
                  Roll Number *
                </label>
                <input
                  id="create-user-roll"
                  type="text"
                  required
                  maxLength={32}
                  value={form.rollNumber}
                  onChange={(e) => updateField('rollNumber', e.target.value)}
                  placeholder="e.g. 2025CSE010"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="create-user-section" className={labelClass}>
                  Section
                </label>
                <input
                  id="create-user-section"
                  type="text"
                  maxLength={32}
                  value={form.section}
                  onChange={(e) => updateField('section', e.target.value)}
                  placeholder="e.g. CSE-A"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="create-user-lab-group" className={labelClass}>
                  Lab Group
                </label>
                <input
                  id="create-user-lab-group"
                  type="text"
                  maxLength={32}
                  value={form.labGroup}
                  onChange={(e) => updateField('labGroup', e.target.value)}
                  placeholder="e.g. G1"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="create-user-elective" className={labelClass}>
                  Elective Code
                </label>
                <input
                  id="create-user-elective"
                  type="text"
                  maxLength={32}
                  value={form.electiveCode}
                  onChange={(e) => updateField('electiveCode', e.target.value)}
                  placeholder="e.g. CS-E1"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="create-user-semester" className={labelClass}>
                  Semester
                </label>
                <input
                  id="create-user-semester"
                  type="text"
                  maxLength={16}
                  value={form.semester}
                  onChange={(e) => updateField('semester', e.target.value)}
                  placeholder="e.g. III"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="create-user-session" className={labelClass}>
                  Session
                </label>
                <input
                  id="create-user-session"
                  type="text"
                  maxLength={32}
                  value={form.session}
                  onChange={(e) => updateField('session', e.target.value)}
                  placeholder="e.g. 2026-27"
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="create-user-classroom" className={labelClass}>
                  Classroom
                </label>
                <input
                  id="create-user-classroom"
                  type="text"
                  maxLength={32}
                  value={form.classroom}
                  onChange={(e) => updateField('classroom', e.target.value)}
                  placeholder="e.g. AB-101"
                  className={inputClass}
                />
              </div>
            </>
          )}
        </div>
      </form>
    </AdminModal>
  )
}

function MockUserFormModal({
  mode = 'create',
  initialUser = null,
  departments = [],
  faculty = [],
  students = [],
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(() => {
    if (mode === 'edit' && initialUser) {
      return {
        displayName: initialUser.displayName || '',
        email: initialUser.email || '',
        username: initialUser.username || '',
        role: initialUser.role || 'DEPARTMENT_ADMIN',
        departmentId: initialUser.departmentId || '',
        linkedFacultyId: initialUser.linkedFacultyId || '',
        linkedStudentId: initialUser.linkedStudentId || '',
        isActive: initialUser.isActive ?? true,
      }
    }
    return {
      displayName: '',
      email: '',
      username: '',
      role: 'DEPARTMENT_ADMIN',
      departmentId: departments.find((d) => d.isActive)?.id || '',
      linkedFacultyId: '',
      linkedStudentId: '',
      isActive: true,
    }
  })

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleRoleChange = (role) => {
    setError('')
    setForm((prev) => ({
      ...prev,
      role,
      departmentId: role === 'SUPER_ADMIN' ? '' : prev.departmentId,
      linkedFacultyId: role === 'FACULTY' ? prev.linkedFacultyId : '',
      linkedStudentId: role === 'STUDENT' ? prev.linkedStudentId : '',
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await onSubmit({
        displayName: form.displayName.trim(),
        email: form.email.trim(),
        username: form.username.trim(),
        role: form.role,
        departmentId: form.role === 'SUPER_ADMIN' ? null : form.departmentId || null,
        linkedFacultyId: form.role === 'FACULTY' ? form.linkedFacultyId || null : null,
        linkedStudentId: form.role === 'STUDENT' ? form.linkedStudentId || null : null,
        isActive: Boolean(form.isActive),
      })
      onClose()
    } catch (err) {
      setError(err?.message || 'Unable to save synthetic user record.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AdminModal
      title={mode === 'edit' ? 'Edit Synthetic User Record' : 'Create Synthetic User Record'}
      subtitle="DEV-only access directory record. Does not provision real authentication credentials or modify AuthContext."
      onClose={onClose}
      maxWidthClass="max-w-xl"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-md border border-abes-border bg-abes-bg px-4 py-2 text-xs font-semibold text-abes-navy hover:bg-abes-surface disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="admin-user-form"
            disabled={submitting}
            className="rounded-md bg-abes-maroon px-4 py-2 text-xs font-semibold text-white hover:bg-abes-maroon/90 disabled:opacity-50"
          >
            {submitting ? 'Saving...' : mode === 'edit' ? 'Save Changes' : 'Create User'}
          </button>
        </>
      }
    >
      <form id="admin-user-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-md border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-800/60 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
              Display Name *
            </label>
            <input
              type="text"
              value={form.displayName}
              onChange={(e) => {
                setError('')
                setForm((p) => ({ ...p, displayName: e.target.value }))
              }}
              placeholder="e.g. Dr. Anjali Sharma"
              className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
              Username
            </label>
            <input
              type="text"
              value={form.username}
              onChange={(e) => setForm((p) => ({ ...p, username: e.target.value }))}
              placeholder="e.g. anjali.sharma"
              className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
              Institutional Email *
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => {
                setError('')
                setForm((p) => ({ ...p, email: e.target.value }))
              }}
              placeholder="name.demo@abes.ac.in"
              className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
              Role *
            </label>
            <select
              value={form.role}
              onChange={(e) => handleRoleChange(e.target.value)}
              className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none"
            >
              {MOCK_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          {form.role !== 'SUPER_ADMIN' && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
                Department {form.role === 'DEPARTMENT_ADMIN' ? '*' : '(optional match)'}
              </label>
              <select
                value={form.departmentId}
                onChange={(e) => setForm((p) => ({ ...p, departmentId: e.target.value }))}
                className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none"
              >
                <option value="">Select Department</option>
                {departments
                  .filter((d) => d.isActive)
                  .map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.code} — {d.name}
                    </option>
                  ))}
              </select>
            </div>
          )}

          {form.role === 'FACULTY' && (
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
                Linked Faculty Profile *
              </label>
              <select
                value={form.linkedFacultyId}
                onChange={(e) => {
                  const fac = faculty.find((f) => f.id === e.target.value)
                  setForm((p) => ({
                    ...p,
                    linkedFacultyId: e.target.value,
                    departmentId: fac?.departmentId || p.departmentId,
                  }))
                }}
                className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none"
              >
                <option value="">Select Faculty Profile</option>
                {faculty.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.employeeCode} — {f.fullName}
                  </option>
                ))}
              </select>
            </div>
          )}

          {form.role === 'STUDENT' && (
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
                Linked Student Profile *
              </label>
              <select
                value={form.linkedStudentId}
                onChange={(e) => {
                  const stu = students.find((s) => s.id === e.target.value)
                  setForm((p) => ({
                    ...p,
                    linkedStudentId: e.target.value,
                    departmentId: stu?.departmentId || p.departmentId,
                  }))
                }}
                className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none"
              >
                <option value="">Select Student Profile</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.rollNumber} — {s.fullName}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <label className="flex items-center gap-2 text-xs font-medium text-abes-navy">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
            className="h-4 w-4 rounded border-abes-border text-abes-maroon"
          />
          Account is active
        </label>
      </form>
    </AdminModal>
  )
}

export default function UserFormModal(props) {
  if (isAdminLocalMockMode()) {
    return <MockUserFormModal {...props} />
  }
  return <LiveCreateUserModal onClose={props.onClose} onSubmit={props.onSubmit} />
}
