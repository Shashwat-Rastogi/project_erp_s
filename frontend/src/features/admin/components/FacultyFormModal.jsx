import { useState } from 'react'
import AdminModal from './AdminModal'

const EMPLOYMENT_TYPES = ['FULL_TIME', 'VISITING', 'ADJUNCT', 'CONTRACT']
const DESIGNATIONS = [
  'Professor',
  'Associate Professor',
  'Assistant Professor',
  'Senior Lecturer',
  'Visiting Faculty',
]

export default function FacultyFormModal({
  initialFaculty,
  departments = [],
  isDeptAdmin = false,
  onClose,
  onSubmit,
}) {
  const isEditing = Boolean(initialFaculty)
  const activeDepts = isEditing ? departments : departments.filter((d) => d.isActive)

  const [employeeCode, setEmployeeCode] = useState(initialFaculty?.employeeCode || '')
  const [fullName, setFullName] = useState(initialFaculty?.fullName || '')
  const [email, setEmail] = useState(initialFaculty?.email || '')
  const [phone, setPhone] = useState(initialFaculty?.phone || '')
  const [departmentId, setDepartmentId] = useState(
    initialFaculty?.departmentId || activeDepts[0]?.id || ''
  )
  const [designation, setDesignation] = useState(
    initialFaculty?.designation || 'Assistant Professor'
  )
  const [employmentType, setEmploymentType] = useState(
    initialFaculty?.employmentType || 'FULL_TIME'
  )
  const [qualification, setQualification] = useState(initialFaculty?.qualification || '')
  const [officeRoom, setOfficeRoom] = useState(initialFaculty?.officeRoom || '')
  const [joiningDate, setJoiningDate] = useState(initialFaculty?.joiningDate || '')
  const [isActive, setIsActive] = useState(initialFaculty?.isActive ?? true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    if (!employeeCode.trim()) {
      setError('Employee code is required.')
      return
    }
    if (!fullName.trim()) {
      setError('Full name is required.')
      return
    }
    if (!email.trim()) {
      setError('Email is required.')
      return
    }
    if (!departmentId) {
      setError('Please select a department.')
      return
    }
    if (!joiningDate) {
      setError('Joining date is required.')
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({
        employeeCode: employeeCode.trim().toUpperCase(),
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        departmentId,
        designation: designation.trim(),
        employmentType,
        qualification: qualification.trim(),
        officeRoom: officeRoom.trim(),
        joiningDate,
        isActive,
      })
      onClose()
    } catch (err) {
      setError(err?.message || 'Unable to save faculty member.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AdminModal
      title={
        isEditing ? `Edit Faculty (${initialFaculty.employeeCode})` : 'Register Faculty Member'
      }
      subtitle="Manage faculty profile, department association, and employment details."
      onClose={onClose}
      maxWidthClass="max-w-2xl"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-abes-border bg-abes-bg px-4 py-2 text-xs font-semibold text-abes-muted hover:text-abes-navy"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="faculty-form"
            disabled={submitting}
            className="rounded-md bg-abes-maroon px-5 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Register Faculty'}
          </button>
        </>
      }
    >
      <form id="faculty-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div
            role="alert"
            className="rounded-md border border-red-300 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700"
          >
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-abes-navy">Employee Code *</label>
            <input
              type="text"
              value={employeeCode}
              onChange={(e) => setEmployeeCode(e.target.value)}
              placeholder="e.g., FAC-ADM-104"
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text uppercase focus:border-abes-maroon focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-abes-navy">Full Name *</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g., Dr. Anirudh Kulkarni"
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text focus:border-abes-maroon focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-abes-navy">Email *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="faculty.demo@abes.ac.in"
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text focus:border-abes-maroon focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-abes-navy">Phone</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98110 10004"
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text focus:border-abes-maroon focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-abes-navy">Department *</label>
            <select
              value={departmentId}
              disabled={isDeptAdmin}
              onChange={(e) => setDepartmentId(e.target.value)}
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs font-semibold text-abes-navy focus:border-abes-maroon focus:outline-none disabled:opacity-60"
            >
              {activeDepts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.code} — {d.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-abes-navy">Designation *</label>
            <select
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs font-semibold text-abes-navy focus:border-abes-maroon focus:outline-none"
            >
              {DESIGNATIONS.map((des) => (
                <option key={des} value={des}>
                  {des}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-abes-navy">Employment Type *</label>
            <select
              value={employmentType}
              onChange={(e) => setEmploymentType(e.target.value)}
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs font-semibold text-abes-navy focus:border-abes-maroon focus:outline-none"
            >
              {EMPLOYMENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-abes-navy">Qualification</label>
            <input
              type="text"
              value={qualification}
              onChange={(e) => setQualification(e.target.value)}
              placeholder="e.g., Ph.D. (CSE)"
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text focus:border-abes-maroon focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-abes-navy">Office / Cabin</label>
            <input
              type="text"
              value={officeRoom}
              onChange={(e) => setOfficeRoom(e.target.value)}
              placeholder="e.g., AB1-310"
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text focus:border-abes-maroon focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-abes-navy">Joining Date *</label>
            <input
              type="date"
              value={joiningDate}
              onChange={(e) => setJoiningDate(e.target.value)}
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs font-medium text-abes-text focus:border-abes-maroon focus:outline-none"
            />
          </div>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-abes-navy">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="accent-abes-maroon"
          />
          Faculty account is active
        </label>
      </form>
    </AdminModal>
  )
}
