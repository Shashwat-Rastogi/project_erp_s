import { useState } from 'react'
import AdminModal from './AdminModal'

export default function ClassFormModal({
  initialClass,
  academicSessions = [],
  departments = [],
  branches = [],
  isDeptAdmin = false,
  hasLinkedGroups = false,
  onClose,
  onSubmit,
}) {
  const isEditing = Boolean(initialClass)
  const lockHierarchy = isEditing && hasLinkedGroups

  const activeSessions = isEditing ? academicSessions : academicSessions.filter((s) => s.isActive)
  const defaultSessionId = initialClass?.sessionId || activeSessions[0]?.id || ''
  const defaultDeptId = initialClass?.departmentId || departments[0]?.id || ''
  const initialDeptBranches = branches.filter((b) => b.departmentId === defaultDeptId)

  const [sessionId, setSessionId] = useState(defaultSessionId)
  const [departmentId, setDepartmentId] = useState(defaultDeptId)
  const [branchId, setBranchId] = useState(
    initialClass?.branchId || initialDeptBranches[0]?.id || ''
  )
  const [academicYear, setAcademicYear] = useState(String(initialClass?.academicYear ?? 1))
  const [semester, setSemester] = useState(String(initialClass?.semester ?? 1))
  const [sectionCode, setSectionCode] = useState(initialClass?.sectionCode || '')
  const [displayName, setDisplayName] = useState(initialClass?.displayName || '')
  const [room, setRoom] = useState(initialClass?.room || '')
  const [isActive, setIsActive] = useState(initialClass?.isActive ?? true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const deptBranches = branches.filter((b) => b.departmentId === departmentId)
  const selectedBranch = branches.find((b) => b.id === branchId) || deptBranches[0]
  const maxYears = selectedBranch?.durationYears || 4
  const maxSemesters = maxYears * 2

  const handleDepartmentChange = (nextDeptId) => {
    setDepartmentId(nextDeptId)
    const nextBranches = branches.filter((b) => b.departmentId === nextDeptId)
    setBranchId(nextBranches[0]?.id || '')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    const parsedYear = Number(academicYear)
    const parsedSem = Number(semester)
    const trimmedCode = sectionCode.trim().toUpperCase()

    if (!sessionId) {
      setError('Please select an active academic session.')
      return
    }
    if (!departmentId) {
      setError('Please select a department.')
      return
    }
    if (!branchId) {
      setError('Please select a branch.')
      return
    }
    if (!Number.isInteger(parsedYear) || parsedYear < 1 || parsedYear > maxYears) {
      setError(`Academic year must be between 1 and ${maxYears}.`)
      return
    }
    if (!Number.isInteger(parsedSem) || parsedSem < 1 || parsedSem > maxSemesters) {
      setError(`Semester must be between 1 and ${maxSemesters}.`)
      return
    }
    if (!trimmedCode) {
      setError('Section code is required.')
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({
        sessionId,
        departmentId,
        branchId,
        academicYear: parsedYear,
        semester: parsedSem,
        sectionCode: trimmedCode,
        displayName: displayName.trim() || trimmedCode,
        coordinatorFacultyId: null,
        room: room.trim(),
        isActive,
      })
      onClose()
    } catch (err) {
      setError(err?.message || 'Unable to save class.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AdminModal
      title={isEditing ? `Edit Class (${initialClass.sectionCode})` : 'Create Class / Section'}
      subtitle="Configure academic hierarchy placement, section code, and classroom."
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
            form="class-form"
            disabled={submitting}
            className="rounded-md bg-abes-maroon px-5 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Class'}
          </button>
        </>
      }
    >
      <form id="class-form" onSubmit={handleSubmit} className="space-y-4">
        {lockHierarchy && (
          <div className="rounded-md border border-abes-gold/50 bg-abes-bg px-3.5 py-2 text-xs text-abes-navy">
            Session, Department, and Branch are locked because groups are linked to this class.
          </div>
        )}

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
            <label className="block text-xs font-semibold text-abes-navy">Academic Session *</label>
            <select
              value={sessionId}
              disabled={lockHierarchy}
              onChange={(e) => setSessionId(e.target.value)}
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs font-semibold text-abes-navy focus:border-abes-maroon focus:outline-none disabled:opacity-60"
            >
              {activeSessions.length === 0 ? (
                <option value="">No active sessions available</option>
              ) : (
                activeSessions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.term})
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-abes-navy">Department *</label>
            <select
              value={departmentId}
              disabled={isDeptAdmin || lockHierarchy}
              onChange={(e) => handleDepartmentChange(e.target.value)}
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs font-semibold text-abes-navy focus:border-abes-maroon focus:outline-none disabled:opacity-60"
            >
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.code} — {d.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-abes-navy">Branch *</label>
            <select
              value={branchId}
              disabled={lockHierarchy}
              onChange={(e) => setBranchId(e.target.value)}
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs font-semibold text-abes-navy focus:border-abes-maroon focus:outline-none disabled:opacity-60"
            >
              {deptBranches.length === 0 ? (
                <option value="">No branches in department</option>
              ) : (
                deptBranches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.code} ({b.durationYears}y)
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-abes-navy">
              Academic Year (1–{maxYears}) *
            </label>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value.replace(/[^0-9]/g, ''))}
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text focus:border-abes-maroon focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-abes-navy">
              Semester (1–{maxSemesters}) *
            </label>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={semester}
              onChange={(e) => setSemester(e.target.value.replace(/[^0-9]/g, ''))}
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text focus:border-abes-maroon focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-abes-navy">Section Code *</label>
            <input
              type="text"
              value={sectionCode}
              onChange={(e) => setSectionCode(e.target.value)}
              placeholder="e.g., CSE-A"
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text uppercase focus:border-abes-maroon focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-abes-navy">Display Name</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g., CSE Section A"
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text focus:border-abes-maroon focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-abes-navy">Classroom / Room</label>
            <input
              type="text"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              placeholder="e.g., AB1-201"
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text focus:border-abes-maroon focus:outline-none"
            />
          </div>
        </div>

        <div className="rounded-md border border-abes-border bg-abes-bg/60 px-3.5 py-2.5 text-xs text-abes-muted">
          <strong className="text-abes-navy">Class Coordinator:</strong> Faculty coordinator
          assignment will be available in the Faculty module.
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-abes-navy">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="accent-abes-maroon"
          />
          Class is active
        </label>
      </form>
    </AdminModal>
  )
}
