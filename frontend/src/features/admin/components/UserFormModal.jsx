import { useState } from 'react'
import AdminModal from './AdminModal'

const ROLES = ['SUPER_ADMIN', 'DEPARTMENT_ADMIN', 'FACULTY', 'STUDENT']

export default function UserFormModal({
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
              {ROLES.map((r) => (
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
