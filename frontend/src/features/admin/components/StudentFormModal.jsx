import { useState } from 'react'
import AdminModal from './AdminModal'

export default function StudentFormModal({
  initialStudent,
  academicSessions = [],
  departments = [],
  branches = [],
  classes = [],
  groups = [],
  subjects = [],
  isDeptAdmin = false,
  onClose,
  onSubmit,
}) {
  const isEditing = Boolean(initialStudent)
  const activeSessions = isEditing ? academicSessions : academicSessions.filter((s) => s.isActive)
  const activeDepts = isEditing ? departments : departments.filter((d) => d.isActive)

  const defaultSessionId = initialStudent?.sessionId || activeSessions[0]?.id || ''
  const defaultDeptId = initialStudent?.departmentId || activeDepts[0]?.id || ''
  const initialBranches = branches.filter((b) => b.departmentId === defaultDeptId)
  const defaultBranchId = initialStudent?.branchId || initialBranches[0]?.id || ''
  const initialClasses = classes.filter(
    (c) =>
      c.sessionId === defaultSessionId &&
      c.departmentId === defaultDeptId &&
      c.branchId === defaultBranchId &&
      (isEditing || c.isActive)
  )

  const [rollNumber, setRollNumber] = useState(initialStudent?.rollNumber || '')
  const [admissionNo, setAdmissionNo] = useState(initialStudent?.admissionNo || '')
  const [fullName, setFullName] = useState(initialStudent?.fullName || '')
  const [email, setEmail] = useState(initialStudent?.email || '')
  const [phone, setPhone] = useState(initialStudent?.phone || '')
  const [sessionId, setSessionId] = useState(defaultSessionId)
  const [departmentId, setDepartmentId] = useState(defaultDeptId)
  const [branchId, setBranchId] = useState(defaultBranchId)
  const [academicYear, setAcademicYear] = useState(
    String(initialStudent?.academicYear ?? initialClasses[0]?.academicYear ?? 1)
  )
  const [semester, setSemester] = useState(
    String(initialStudent?.semester ?? initialClasses[0]?.semester ?? 1)
  )
  const [classId, setClassId] = useState(initialStudent?.classId || initialClasses[0]?.id || '')
  const [groupName, setGroupName] = useState(initialStudent?.groupName || '')
  const [enrolledSubjectIds, setEnrolledSubjectIds] = useState(
    initialStudent?.enrolledSubjectIds ?? []
  )
  const [isActive, setIsActive] = useState(initialStudent?.isActive ?? true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const deptBranches = branches.filter(
    (b) => b.departmentId === departmentId && (isEditing || b.isActive)
  )
  const eligibleClasses = classes.filter(
    (c) =>
      c.sessionId === sessionId &&
      c.departmentId === departmentId &&
      c.branchId === branchId &&
      Number(c.academicYear) === Number(academicYear) &&
      Number(c.semester) === Number(semester) &&
      (isEditing || c.isActive)
  )
  const classGroups = groups.filter((g) => g.classId === classId && (isEditing || g.isActive))
  const eligibleSubjects = subjects.filter(
    (s) =>
      s.offeredClassIds?.includes(classId) &&
      Number(s.semester) === Number(semester) &&
      (isEditing || s.isActive)
  )

  const syncClassSelection = (nextSessionId, nextDeptId, nextBranchId, nextYear, nextSem) => {
    const matches = classes.filter(
      (c) =>
        c.sessionId === nextSessionId &&
        c.departmentId === nextDeptId &&
        c.branchId === nextBranchId &&
        Number(c.academicYear) === Number(nextYear) &&
        Number(c.semester) === Number(nextSem) &&
        (isEditing || c.isActive)
    )
    const nextClsId = matches[0]?.id || ''
    setClassId(nextClsId)
    setGroupName('')
    setEnrolledSubjectIds([])
  }

  const handleDepartmentChange = (nextDeptId) => {
    setDepartmentId(nextDeptId)
    const nextBranches = branches.filter((b) => b.departmentId === nextDeptId)
    const nextBranchId = nextBranches[0]?.id || ''
    setBranchId(nextBranchId)
    syncClassSelection(sessionId, nextDeptId, nextBranchId, academicYear, semester)
  }

  const handleBranchChange = (nextBranchId) => {
    setBranchId(nextBranchId)
    syncClassSelection(sessionId, departmentId, nextBranchId, academicYear, semester)
  }

  const toggleSubject = (subjId) => {
    setEnrolledSubjectIds((prev) =>
      prev.includes(subjId) ? prev.filter((id) => id !== subjId) : [...prev, subjId]
    )
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    if (!rollNumber.trim() || !admissionNo.trim() || !fullName.trim() || !email.trim()) {
      setError('Roll number, admission number, name, and email are required.')
      return
    }
    if (!classId) {
      setError('Please select a valid class matching the academic hierarchy.')
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({
        rollNumber: rollNumber.trim().toUpperCase(),
        admissionNo: admissionNo.trim().toUpperCase(),
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        sessionId,
        departmentId,
        branchId,
        academicYear: Number(academicYear),
        semester: Number(semester),
        classId,
        groupName,
        enrolledSubjectIds,
        isActive,
      })
      onClose()
    } catch (err) {
      setError(err?.message || 'Unable to save student.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AdminModal
      title={isEditing ? `Edit Student (${initialStudent.rollNumber})` : 'Register Student'}
      subtitle="Configure student identity, academic placement, group, and subject enrollments."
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
            form="student-form"
            disabled={submitting}
            className="rounded-md bg-abes-maroon px-5 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Register Student'}
          </button>
        </>
      }
    >
      <form id="student-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div
            role="alert"
            className="rounded-md border border-red-300 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700"
          >
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-abes-navy">Roll Number *</label>
            <input
              type="text"
              value={rollNumber}
              onChange={(e) => setRollNumber(e.target.value)}
              placeholder="2025ADM1003"
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text uppercase focus:border-abes-maroon focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-abes-navy">Admission No *</label>
            <input
              type="text"
              value={admissionNo}
              onChange={(e) => setAdmissionNo(e.target.value)}
              placeholder="ADM/2025/1003"
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text uppercase focus:border-abes-maroon focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-abes-navy">Full Name *</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Student Full Name"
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
              placeholder="student.demo@abes.ac.in"
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text focus:border-abes-maroon focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-abes-navy">Phone</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 99110 20004"
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text focus:border-abes-maroon focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-abes-navy">Session *</label>
            <select
              value={sessionId}
              onChange={(e) => {
                setSessionId(e.target.value)
                syncClassSelection(e.target.value, departmentId, branchId, academicYear, semester)
              }}
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs font-semibold text-abes-navy focus:border-abes-maroon focus:outline-none"
            >
              {activeSessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.term})
                </option>
              ))}
            </select>
          </div>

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
              {deptBranches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.code}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div>
            <label className="block text-xs font-semibold text-abes-navy">Year *</label>
            <input
              type="text"
              inputMode="numeric"
              value={academicYear}
              onChange={(e) => {
                const v = e.target.value.replace(/[^0-9]/g, '')
                setAcademicYear(v)
                syncClassSelection(sessionId, departmentId, branchId, v, semester)
              }}
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text focus:border-abes-maroon focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-abes-navy">Semester *</label>
            <input
              type="text"
              inputMode="numeric"
              value={semester}
              onChange={(e) => {
                const v = e.target.value.replace(/[^0-9]/g, '')
                setSemester(v)
                syncClassSelection(sessionId, departmentId, branchId, academicYear, v)
              }}
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text focus:border-abes-maroon focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-abes-navy">Class / Section *</label>
            <select
              value={classId}
              onChange={(e) => {
                setClassId(e.target.value)
                setGroupName('')
                setEnrolledSubjectIds([])
              }}
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs font-semibold text-abes-navy focus:border-abes-maroon focus:outline-none"
            >
              {eligibleClasses.length === 0 ? (
                <option value="">No matching class</option>
              ) : (
                eligibleClasses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.sectionCode}
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-abes-navy">Group</label>
            <select
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs font-semibold text-abes-navy focus:border-abes-maroon focus:outline-none"
            >
              <option value="">None</option>
              {classGroups.map((g) => (
                <option key={g.id} value={g.name}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-2 border-t border-abes-border pt-3">
          <p className="text-[11px] font-semibold tracking-wider text-abes-maroon uppercase">
            Subject Enrollments ({enrolledSubjectIds.length} selected)
          </p>
          {eligibleSubjects.length === 0 ? (
            <p className="text-xs text-abes-muted">
              No subjects are currently offered to the selected class and semester.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {eligibleSubjects.map((subj) => {
                const checked = enrolledSubjectIds.includes(subj.id)
                return (
                  <label
                    key={subj.id}
                    className={`flex cursor-pointer items-center justify-between rounded-md border px-3 py-2 text-xs ${
                      checked
                        ? 'border-abes-maroon bg-abes-maroon/10 text-abes-navy'
                        : 'border-abes-border bg-abes-bg text-abes-text'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 font-medium">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSubject(subj.id)}
                        className="accent-abes-maroon"
                      />
                      <span>
                        <strong className="text-abes-maroon">{subj.code}</strong> — {subj.name}
                      </span>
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
          Student account is active
        </label>
      </form>
    </AdminModal>
  )
}
