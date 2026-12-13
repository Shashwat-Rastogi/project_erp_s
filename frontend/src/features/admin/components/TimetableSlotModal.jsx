import { useMemo, useState } from 'react'
import AdminModal from './AdminModal'

const DAYS = [
  { value: 'MON', label: 'Monday' },
  { value: 'TUE', label: 'Tuesday' },
  { value: 'WED', label: 'Wednesday' },
  { value: 'THU', label: 'Thursday' },
  { value: 'FRI', label: 'Friday' },
  { value: 'SAT', label: 'Saturday' },
]

const SLOT_TYPES = ['LECTURE', 'LAB', 'TUTORIAL', 'WORKSHOP']

export default function TimetableSlotModal({
  mode = 'create',
  initialSlot = null,
  academicSessions = [],
  departments = [],
  branches = [],
  classes = [],
  groups = [],
  subjects = [],
  faculty = [],
  facultyAllocations = [],
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(() => {
    if (mode === 'edit' && initialSlot) {
      return {
        sessionId: initialSlot.sessionId || '',
        departmentId: initialSlot.departmentId || '',
        branchId: initialSlot.branchId || '',
        classId: initialSlot.classId || '',
        groupId: initialSlot.groupId || '',
        subjectId: initialSlot.subjectId || '',
        facultyId: initialSlot.facultyId || '',
        dayOfWeek: initialSlot.dayOfWeek || 'MON',
        periodNumber: String(initialSlot.periodNumber || 1),
        startTime: initialSlot.startTime || '08:50',
        endTime: initialSlot.endTime || '09:40',
        room: initialSlot.room || '',
        slotType: initialSlot.slotType || 'LECTURE',
      }
    }
    const defaultSession = academicSessions.find((s) => s.isActive) || academicSessions[0]
    const defaultDept = departments.find((d) => d.isActive) || departments[0]
    return {
      sessionId: defaultSession?.id || '',
      departmentId: defaultDept?.id || '',
      branchId: '',
      classId: '',
      groupId: '',
      subjectId: '',
      facultyId: '',
      dayOfWeek: 'MON',
      periodNumber: '1',
      startTime: '08:50',
      endTime: '09:40',
      room: '',
      slotType: 'LECTURE',
    }
  })

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const activeBranches = useMemo(
    () => branches.filter((b) => b.departmentId === form.departmentId && b.isActive),
    [branches, form.departmentId]
  )

  const activeClasses = useMemo(
    () =>
      classes.filter(
        (c) =>
          c.sessionId === form.sessionId &&
          c.departmentId === form.departmentId &&
          c.branchId === form.branchId &&
          c.isActive
      ),
    [classes, form.sessionId, form.departmentId, form.branchId]
  )

  const activeGroups = useMemo(
    () => groups.filter((g) => g.classId === form.classId && g.isActive),
    [groups, form.classId]
  )

  const offeredSubjects = useMemo(() => {
    if (!form.classId) return []
    return subjects.filter(
      (s) =>
        s.isActive &&
        s.departmentId === form.departmentId &&
        s.branchId === form.branchId &&
        Array.isArray(s.offeredClassIds) &&
        s.offeredClassIds.includes(form.classId)
    )
  }, [subjects, form.classId, form.departmentId, form.branchId])

  const deptFaculty = useMemo(() => {
    const allocatedIds = new Set(
      facultyAllocations
        .filter(
          (a) =>
            a.isActive &&
            a.classId === form.classId &&
            (!form.subjectId || a.subjectId === form.subjectId)
        )
        .map((a) => a.facultyId)
    )
    return faculty
      .filter((f) => f.isActive && f.departmentId === form.departmentId)
      .map((f) => ({ ...f, isAllocated: allocatedIds.has(f.id) }))
      .sort((a, b) => Number(b.isAllocated) - Number(a.isAllocated))
  }, [faculty, facultyAllocations, form.departmentId, form.classId, form.subjectId])

  const handleFieldChange = (field, value) => {
    setError('')
    setForm((prev) => {
      const next = { ...prev, [field]: value }
      if (field === 'sessionId') {
        next.classId = ''
        next.groupId = ''
        next.subjectId = ''
      } else if (field === 'departmentId') {
        next.branchId = ''
        next.classId = ''
        next.groupId = ''
        next.subjectId = ''
        next.facultyId = ''
      } else if (field === 'branchId') {
        next.classId = ''
        next.groupId = ''
        next.subjectId = ''
      } else if (field === 'classId') {
        next.groupId = ''
        next.subjectId = ''
      }
      return next
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await onSubmit({
        sessionId: form.sessionId,
        departmentId: form.departmentId,
        branchId: form.branchId,
        classId: form.classId,
        groupId: form.groupId || null,
        subjectId: form.subjectId,
        facultyId: form.facultyId,
        dayOfWeek: form.dayOfWeek,
        periodNumber: Number(form.periodNumber),
        startTime: form.startTime,
        endTime: form.endTime,
        room: form.room.trim(),
        slotType: form.slotType,
      })
      onClose()
    } catch (err) {
      setError(err?.message || 'Unable to save timetable slot.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AdminModal
      title={mode === 'edit' ? 'Edit Draft Timetable Slot' : 'Add Draft Timetable Slot'}
      subtitle="All conflicts (faculty, room, class, and All-vs-group time intersections) are validated automatically."
      onClose={onClose}
      maxWidthClass="max-w-2xl"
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
            form="timetable-slot-form"
            disabled={submitting}
            className="rounded-md bg-abes-maroon px-4 py-2 text-xs font-semibold text-white hover:bg-abes-maroon/90 disabled:opacity-50"
          >
            {submitting ? 'Validating...' : mode === 'edit' ? 'Save Draft Slot' : 'Add Draft Slot'}
          </button>
        </>
      }
    >
      <form id="timetable-slot-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-md border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-800/60 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
              Academic Session *
            </label>
            <select
              value={form.sessionId}
              onChange={(e) => handleFieldChange('sessionId', e.target.value)}
              className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none"
            >
              <option value="">Select Session</option>
              {academicSessions
                .filter((s) => s.isActive)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.term})
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
              Department *
            </label>
            <select
              value={form.departmentId}
              onChange={(e) => handleFieldChange('departmentId', e.target.value)}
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

          <div>
            <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
              Branch *
            </label>
            <select
              value={form.branchId}
              onChange={(e) => handleFieldChange('branchId', e.target.value)}
              disabled={!form.departmentId}
              className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none disabled:opacity-60"
            >
              <option value="">Select Branch</option>
              {activeBranches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.code} — {b.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
              Class / Section *
            </label>
            <select
              value={form.classId}
              onChange={(e) => handleFieldChange('classId', e.target.value)}
              disabled={!form.branchId}
              className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none disabled:opacity-60"
            >
              <option value="">Select Class</option>
              {activeClasses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.displayName || c.sectionCode} (Sem {c.semester})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
              Group Scope
            </label>
            <select
              value={form.groupId}
              onChange={(e) => handleFieldChange('groupId', e.target.value)}
              disabled={!form.classId}
              className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none disabled:opacity-60"
            >
              <option value="">All (Entire Class)</option>
              {activeGroups.map((g) => (
                <option key={g.id} value={g.id}>
                  Group {g.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
              Subject *
            </label>
            <select
              value={form.subjectId}
              onChange={(e) => handleFieldChange('subjectId', e.target.value)}
              disabled={!form.classId}
              className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none disabled:opacity-60"
            >
              <option value="">Select Subject</option>
              {offeredSubjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} — {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
              Faculty Member *
            </label>
            <select
              value={form.facultyId}
              onChange={(e) => handleFieldChange('facultyId', e.target.value)}
              disabled={!form.departmentId}
              className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none disabled:opacity-60"
            >
              <option value="">Select Faculty</option>
              {deptFaculty.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.employeeCode} — {f.fullName}
                  {f.isAllocated ? ' ★ (Allocated)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
              Day of Week *
            </label>
            <select
              value={form.dayOfWeek}
              onChange={(e) => handleFieldChange('dayOfWeek', e.target.value)}
              className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none"
            >
              {DAYS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
              Slot Type *
            </label>
            <select
              value={form.slotType}
              onChange={(e) => handleFieldChange('slotType', e.target.value)}
              className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none"
            >
              {SLOT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
              Start Time (HH:MM) *
            </label>
            <input
              type="time"
              value={form.startTime}
              onChange={(e) => handleFieldChange('startTime', e.target.value)}
              className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
              End Time (HH:MM) *
            </label>
            <input
              type="time"
              value={form.endTime}
              onChange={(e) => handleFieldChange('endTime', e.target.value)}
              className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
              Period Number *
            </label>
            <input
              type="number"
              min={1}
              max={12}
              value={form.periodNumber}
              onChange={(e) => handleFieldChange('periodNumber', e.target.value)}
              className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
              Classroom / Lab Room *
            </label>
            <input
              type="text"
              value={form.room}
              onChange={(e) => handleFieldChange('room', e.target.value)}
              placeholder="e.g. KC-FF-405 or LAB-10"
              className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none"
            />
          </div>
        </div>
      </form>
    </AdminModal>
  )
}
