import { useState } from 'react'
import AdminModal from './AdminModal'

const SUBJECT_TYPES = ['THEORY', 'LAB', 'ELECTIVE', 'WORKSHOP']

export default function SubjectFormModal({
  initialSubject,
  departments = [],
  branches = [],
  classes = [],
  isDeptAdmin = false,
  onClose,
  onSubmit,
}) {
  const isEditing = Boolean(initialSubject)
  const activeDepts = isEditing ? departments : departments.filter((d) => d.isActive)
  const defaultDeptId = initialSubject?.departmentId || activeDepts[0]?.id || ''
  const initialDeptBranches = branches.filter(
    (b) => b.departmentId === defaultDeptId && (isEditing || b.isActive)
  )

  const [code, setCode] = useState(initialSubject?.code || '')
  const [name, setName] = useState(initialSubject?.name || '')
  const [description, setDescription] = useState(initialSubject?.description || '')
  const [subjectType, setSubjectType] = useState(initialSubject?.subjectType || 'THEORY')
  const [departmentId, setDepartmentId] = useState(defaultDeptId)
  const [branchId, setBranchId] = useState(
    initialSubject?.branchId || initialDeptBranches[0]?.id || ''
  )
  const [semester, setSemester] = useState(String(initialSubject?.semester ?? 1))
  const [credits, setCredits] = useState(String(initialSubject?.credits ?? 4))
  const [maxMarks, setMaxMarks] = useState(String(initialSubject?.maxMarks ?? 100))
  const [offeredClassIds, setOfferedClassIds] = useState(initialSubject?.offeredClassIds ?? [])
  const [isActive, setIsActive] = useState(initialSubject?.isActive ?? true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const deptBranches = branches.filter(
    (b) => b.departmentId === departmentId && (isEditing || b.isActive)
  )
  const selectedBranch = branches.find((b) => b.id === branchId) || deptBranches[0]
  const maxSemesters = (selectedBranch?.durationYears || 4) * 2
  const parsedSemester = Number(semester)

  const eligibleClasses = classes.filter(
    (cls) =>
      cls.isActive &&
      cls.departmentId === departmentId &&
      cls.branchId === branchId &&
      Number(cls.semester) === parsedSemester
  )

  const handleDepartmentChange = (nextDeptId) => {
    setDepartmentId(nextDeptId)
    const nextBranches = branches.filter(
      (b) => b.departmentId === nextDeptId && (isEditing || b.isActive)
    )
    setBranchId(nextBranches[0]?.id || '')
    setOfferedClassIds([])
  }

  const handleBranchChange = (nextBranchId) => {
    setBranchId(nextBranchId)
    setOfferedClassIds([])
  }

  const handleSemesterChange = (rawVal) => {
    const cleaned = rawVal.replace(/[^0-9]/g, '')
    setSemester(cleaned)
    const nextSem = Number(cleaned)
    setOfferedClassIds((prev) =>
      prev.filter((id) => {
        const cls = classes.find((c) => c.id === id)
        return cls && Number(cls.semester) === nextSem
      })
    )
  }

  const toggleClassOffering = (classId) => {
    setOfferedClassIds((prev) =>
      prev.includes(classId) ? prev.filter((id) => id !== classId) : [...prev, classId]
    )
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    const trimmedCode = code.trim().toUpperCase()
    const trimmedName = name.trim()
    const parsedCredits = Number(credits)
    const parsedMaxMarks = Number(maxMarks)

    if (!trimmedCode) {
      setError('Subject code is required.')
      return
    }
    if (!trimmedName) {
      setError('Subject name is required.')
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
    if (!Number.isInteger(parsedSemester) || parsedSemester < 1 || parsedSemester > maxSemesters) {
      setError(`Semester must be between 1 and ${maxSemesters}.`)
      return
    }
    if (!Number.isFinite(parsedCredits) || parsedCredits <= 0) {
      setError('Credits must be a positive number.')
      return
    }
    if (!Number.isFinite(parsedMaxMarks) || parsedMaxMarks <= 0) {
      setError('Maximum marks must be a positive number.')
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({
        code: trimmedCode,
        name: trimmedName,
        description: description.trim(),
        subjectType,
        departmentId,
        branchId,
        semester: parsedSemester,
        credits: parsedCredits,
        maxMarks: parsedMaxMarks,
        offeredClassIds,
        isActive,
      })
      onClose()
    } catch (err) {
      setError(err?.message || 'Unable to save subject.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AdminModal
      title={isEditing ? `Edit Subject (${initialSubject.code})` : 'Create Subject'}
      subtitle="Define subject metadata, academic mapping, and eligible class offerings."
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
            form="subject-form"
            disabled={submitting}
            className="rounded-md bg-abes-maroon px-5 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Subject'}
          </button>
        </>
      }
    >
      <form id="subject-form" onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div
            role="alert"
            className="rounded-md border border-red-300 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700"
          >
            {error}
          </div>
        )}

        <div className="space-y-3">
          <p className="text-[11px] font-semibold tracking-wider text-abes-maroon uppercase">
            Basic Information
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-abes-navy">Subject Code *</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g., SUB-CSE-303"
                className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text uppercase focus:border-abes-maroon focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-abes-navy">Subject Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Database Management Systems"
                className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text focus:border-abes-maroon focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-abes-navy">Subject Type *</label>
              <select
                value={subjectType}
                onChange={(e) => setSubjectType(e.target.value)}
                className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs font-semibold text-abes-navy focus:border-abes-maroon focus:outline-none"
              >
                {SUBJECT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-abes-navy">Description</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief syllabus or focus area..."
                className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text focus:border-abes-maroon focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="space-y-3 border-t border-abes-border pt-4">
          <p className="text-[11px] font-semibold tracking-wider text-abes-maroon uppercase">
            Academic Mapping
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-abes-navy">Department *</label>
              <select
                value={departmentId}
                disabled={isDeptAdmin}
                onChange={(e) => handleDepartmentChange(e.target.value)}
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
              <label className="block text-xs font-semibold text-abes-navy">Branch *</label>
              <select
                value={branchId}
                onChange={(e) => handleBranchChange(e.target.value)}
                className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs font-semibold text-abes-navy focus:border-abes-maroon focus:outline-none"
              >
                {deptBranches.length === 0 ? (
                  <option value="">No active branches</option>
                ) : (
                  deptBranches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.code} — {b.name}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-abes-navy">
                Semester (1–{maxSemesters}) *
              </label>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={semester}
                onChange={(e) => handleSemesterChange(e.target.value)}
                className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text focus:border-abes-maroon focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-abes-navy">Credits *</label>
              <input
                type="text"
                inputMode="decimal"
                value={credits}
                onChange={(e) => setCredits(e.target.value.replace(/[^0-9.]/g, ''))}
                className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text focus:border-abes-maroon focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-abes-navy">Maximum Marks *</label>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={maxMarks}
                onChange={(e) => setMaxMarks(e.target.value.replace(/[^0-9]/g, ''))}
                className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text focus:border-abes-maroon focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="space-y-2.5 border-t border-abes-border pt-4">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold tracking-wider text-abes-maroon uppercase">
              Class Offerings ({offeredClassIds.length} selected)
            </p>
            <span className="text-[11px] text-abes-muted">
              Active classes matching selected department, branch &amp; semester
            </span>
          </div>

          {eligibleClasses.length === 0 ? (
            <div className="rounded-md border border-dashed border-abes-border bg-abes-bg/60 px-3.5 py-3 text-xs text-abes-muted">
              No active classes match this department, branch, and semester. You can still save the
              subject and link classes later.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {eligibleClasses.map((cls) => {
                const checked = offeredClassIds.includes(cls.id)
                return (
                  <label
                    key={cls.id}
                    className={`flex cursor-pointer items-center justify-between rounded-md border px-3 py-2 text-xs transition-colors ${
                      checked
                        ? 'border-abes-maroon bg-abes-maroon/10 text-abes-navy'
                        : 'border-abes-border bg-abes-bg text-abes-text hover:bg-abes-border/30'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 font-medium">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleClassOffering(cls.id)}
                        className="accent-abes-maroon"
                      />
                      <span>
                        <strong className="text-abes-maroon">{cls.sectionCode}</strong> —{' '}
                        {cls.displayName}
                      </span>
                    </span>
                    <span className="text-[11px] text-abes-muted">
                      Y{cls.academicYear}, S{cls.semester}
                    </span>
                  </label>
                )
              })}
            </div>
          )}
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-abes-navy">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="accent-abes-maroon"
          />
          Subject is active
        </label>
      </form>
    </AdminModal>
  )
}
