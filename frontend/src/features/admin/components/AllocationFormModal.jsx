import { useMemo, useState } from 'react'
import AdminModal from './AdminModal'

const EMPTY_FORM = {
  sessionId: '',
  departmentId: '',
  branchId: '',
  classId: '',
  semester: '',
  groupId: '',
  subjectId: '',
  facultyId: '',
  isActive: true,
}

export default function AllocationFormModal({
  mode = 'create',
  initialAllocation = null,
  departments = [],
  branches = [],
  academicSessions = [],
  classes = [],
  groups = [],
  subjects = [],
  faculty = [],
  isDepartmentAdmin = false,
  scopedDepartmentId = '',
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(() => {
    if (mode === 'edit' && initialAllocation) {
      return {
        sessionId: initialAllocation.sessionId || '',
        departmentId: initialAllocation.departmentId || '',
        branchId: initialAllocation.branchId || '',
        classId: initialAllocation.classId || '',
        semester: initialAllocation.semester ? String(initialAllocation.semester) : '',
        groupId: initialAllocation.groupId || '',
        subjectId: initialAllocation.subjectId || '',
        facultyId: initialAllocation.facultyId || '',
        isActive: initialAllocation.isActive ?? true,
      }
    }

    const defaultSession = academicSessions.find((s) => s.isActive) || academicSessions[0]
    const defaultDeptId = isDepartmentAdmin
      ? scopedDepartmentId
      : departments.find((d) => d.isActive)?.id || ''

    return {
      ...EMPTY_FORM,
      sessionId: defaultSession?.id || '',
      departmentId: defaultDeptId,
    }
  })

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const availableSessions = useMemo(
    () =>
      academicSessions.filter(
        (s) => s.isActive || (mode === 'edit' && s.id === initialAllocation?.sessionId)
      ),
    [academicSessions, mode, initialAllocation]
  )

  const availableDepartments = useMemo(() => {
    if (isDepartmentAdmin) {
      return departments.filter((d) => d.id === scopedDepartmentId)
    }
    return departments.filter(
      (d) => d.isActive || (mode === 'edit' && d.id === initialAllocation?.departmentId)
    )
  }, [departments, isDepartmentAdmin, scopedDepartmentId, mode, initialAllocation])

  const availableBranches = useMemo(() => {
    if (!form.departmentId) return []
    return branches.filter(
      (b) =>
        b.departmentId === form.departmentId &&
        (b.isActive || (mode === 'edit' && b.id === initialAllocation?.branchId))
    )
  }, [branches, form.departmentId, mode, initialAllocation])

  const availableClasses = useMemo(() => {
    if (!form.sessionId || !form.departmentId || !form.branchId) return []
    return classes.filter(
      (c) =>
        c.sessionId === form.sessionId &&
        c.departmentId === form.departmentId &&
        c.branchId === form.branchId &&
        (c.isActive || (mode === 'edit' && c.id === initialAllocation?.classId))
    )
  }, [classes, form.sessionId, form.departmentId, form.branchId, mode, initialAllocation])

  const selectedClass = useMemo(
    () => classes.find((c) => c.id === form.classId) || null,
    [classes, form.classId]
  )

  const availableGroups = useMemo(() => {
    if (!form.classId) return []
    return groups.filter(
      (g) =>
        g.classId === form.classId &&
        (g.isActive || (mode === 'edit' && g.id === initialAllocation?.groupId))
    )
  }, [groups, form.classId, mode, initialAllocation])

  const availableSubjects = useMemo(() => {
    if (!selectedClass) return []
    const clsSem = Number(selectedClass.semester)
    return subjects.filter(
      (s) =>
        s.departmentId === selectedClass.departmentId &&
        s.branchId === selectedClass.branchId &&
        Number(s.semester) === clsSem &&
        Array.isArray(s.offeredClassIds) &&
        s.offeredClassIds.includes(selectedClass.id) &&
        (s.isActive || (mode === 'edit' && s.id === initialAllocation?.subjectId))
    )
  }, [subjects, selectedClass, mode, initialAllocation])

  const availableFaculty = useMemo(() => {
    if (!form.departmentId) return []
    return faculty.filter(
      (f) =>
        f.departmentId === form.departmentId &&
        (f.isActive || (mode === 'edit' && f.id === initialAllocation?.facultyId))
    )
  }, [faculty, form.departmentId, mode, initialAllocation])

  const semesterDisplay = selectedClass ? String(selectedClass.semester) : form.semester

  const handleFieldChange = (field, value) => {
    setError('')
    setForm((prev) => {
      const next = { ...prev, [field]: value }
      if (field === 'sessionId') {
        next.classId = ''
        next.semester = ''
        next.groupId = ''
        next.subjectId = ''
      } else if (field === 'departmentId') {
        next.branchId = ''
        next.classId = ''
        next.semester = ''
        next.groupId = ''
        next.subjectId = ''
        next.facultyId = ''
      } else if (field === 'branchId') {
        next.classId = ''
        next.semester = ''
        next.groupId = ''
        next.subjectId = ''
      } else if (field === 'classId') {
        const cls = classes.find((c) => c.id === value)
        next.semester = cls ? String(cls.semester) : ''
        next.groupId = ''
        next.subjectId = ''
      }
      return next
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.sessionId || !form.departmentId || !form.branchId || !form.classId) {
      setError('Please select academic session, department, branch, and class.')
      return
    }
    if (!form.subjectId) {
      setError('Please select a subject offered to the chosen class.')
      return
    }
    if (!form.facultyId) {
      setError('Please select a faculty member from the same department.')
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({
        sessionId: form.sessionId,
        departmentId: form.departmentId,
        branchId: form.branchId,
        classId: form.classId,
        semester: Number(selectedClass?.semester || form.semester),
        groupId: form.groupId || null,
        subjectId: form.subjectId,
        facultyId: form.facultyId,
        isActive: Boolean(form.isActive),
      })
      onClose()
    } catch (err) {
      setError(err?.message || 'Unable to save faculty allocation.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AdminModal
      title={mode === 'edit' ? 'Edit Faculty Allocation' : 'Create Faculty Allocation'}
      subtitle="Assign a department faculty member to a subject offered in a specific class and optional group."
      onClose={onClose}
      maxWidthClass="max-w-2xl"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-md border border-abes-border bg-abes-bg px-4 py-2 text-sm font-medium text-abes-navy transition-colors hover:bg-abes-surface disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="allocation-form"
            disabled={submitting}
            className="rounded-md bg-abes-maroon px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-abes-maroon/90 disabled:opacity-50"
          >
            {submitting ? 'Saving...' : mode === 'edit' ? 'Save Changes' : 'Create Allocation'}
          </button>
        </>
      }
    >
      <form id="allocation-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-md border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-800/60 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-abes-muted">
              Academic Session <span className="text-red-500">*</span>
            </label>
            <select
              value={form.sessionId}
              onChange={(e) => handleFieldChange('sessionId', e.target.value)}
              className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-navy focus:border-abes-maroon focus:outline-none"
            >
              <option value="">Select Session</option>
              {availableSessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.term})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-abes-muted">
              Department <span className="text-red-500">*</span>
            </label>
            <select
              value={form.departmentId}
              onChange={(e) => handleFieldChange('departmentId', e.target.value)}
              disabled={isDepartmentAdmin}
              className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-navy focus:border-abes-maroon focus:outline-none disabled:cursor-not-allowed disabled:opacity-70"
            >
              {!isDepartmentAdmin && <option value="">Select Department</option>}
              {availableDepartments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.code} — {d.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-abes-muted">
              Branch <span className="text-red-500">*</span>
            </label>
            <select
              value={form.branchId}
              onChange={(e) => handleFieldChange('branchId', e.target.value)}
              disabled={!form.departmentId}
              className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-navy focus:border-abes-maroon focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              <option value="">Select Branch</option>
              {availableBranches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.code} — {b.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-abes-muted">
              Class / Section <span className="text-red-500">*</span>
            </label>
            <select
              value={form.classId}
              onChange={(e) => handleFieldChange('classId', e.target.value)}
              disabled={!form.branchId || !form.sessionId}
              className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-navy focus:border-abes-maroon focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              <option value="">Select Class</option>
              {availableClasses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.displayName || c.sectionCode} (Y{c.academicYear} · Sem {c.semester})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-abes-muted">
              Semester
            </label>
            <input
              type="text"
              readOnly
              value={semesterDisplay ? `Semester ${semesterDisplay}` : 'Auto-filled from class'}
              className="w-full cursor-default rounded-md border border-abes-border bg-abes-bg/60 px-3 py-2 text-sm text-abes-muted focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-abes-muted">
              Group Scope
            </label>
            <select
              value={form.groupId}
              onChange={(e) => handleFieldChange('groupId', e.target.value)}
              disabled={!form.classId}
              className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-navy focus:border-abes-maroon focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              <option value="">All (Entire Class)</option>
              {availableGroups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-abes-muted">
              Subject (Offered to Selected Class) <span className="text-red-500">*</span>
            </label>
            <select
              value={form.subjectId}
              onChange={(e) => handleFieldChange('subjectId', e.target.value)}
              disabled={!form.classId}
              className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-navy focus:border-abes-maroon focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              <option value="">
                {!form.classId
                  ? 'Select a class first'
                  : availableSubjects.length === 0
                    ? 'No active subjects offered to this class'
                    : 'Select Subject'}
              </option>
              {availableSubjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} — {s.name} ({s.subjectType}, {s.credits} cr)
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-abes-muted">
              Faculty Member <span className="text-red-500">*</span>
            </label>
            <select
              value={form.facultyId}
              onChange={(e) => handleFieldChange('facultyId', e.target.value)}
              disabled={!form.departmentId}
              className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-navy focus:border-abes-maroon focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              <option value="">
                {!form.departmentId
                  ? 'Select a department first'
                  : availableFaculty.length === 0
                    ? 'No active faculty in this department'
                    : 'Select Faculty'}
              </option>
              {availableFaculty.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.employeeCode} — {f.fullName} ({f.designation})
                </option>
              ))}
            </select>
          </div>
        </div>

        <label className="flex items-center gap-2.5 pt-1 text-sm text-abes-navy">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => handleFieldChange('isActive', e.target.checked)}
            className="h-4 w-4 rounded border-abes-border text-abes-maroon focus:ring-abes-maroon"
          />
          <span>Allocation is active</span>
        </label>
      </form>
    </AdminModal>
  )
}
