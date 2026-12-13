import { useState } from 'react'
import AdminModal from './AdminModal'

const EVENT_TYPES = [
  'HOLIDAY',
  'EXAMINATION',
  'ACADEMIC_EVENT',
  'REGISTRATION',
  'DEADLINE',
  'WORKSHOP',
  'OTHER',
]
const AUDIENCES = ['ALL', 'STUDENTS', 'FACULTY', 'ADMIN']

export default function CalendarEventModal({
  mode = 'create',
  initialEvent = null,
  academicSessions = [],
  departments = [],
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(() => {
    if (mode === 'edit' && initialEvent) {
      return {
        sessionId: initialEvent.sessionId || '',
        title: initialEvent.title || '',
        description: initialEvent.description || '',
        eventType: initialEvent.eventType || 'ACADEMIC_EVENT',
        startDate: initialEvent.startDate || '',
        endDate: initialEvent.endDate || '',
        isAllDay: initialEvent.isAllDay ?? true,
        startTime: initialEvent.startTime || '09:00',
        endTime: initialEvent.endTime || '17:00',
        audience: initialEvent.audience || 'ALL',
        departmentIds: Array.isArray(initialEvent.departmentIds) ? initialEvent.departmentIds : [],
        status: initialEvent.status || 'DRAFT',
      }
    }
    const defaultSession = academicSessions.find((s) => s.isActive) || academicSessions[0]
    return {
      sessionId: defaultSession?.id || '',
      title: '',
      description: '',
      eventType: 'ACADEMIC_EVENT',
      startDate: '2026-12-20',
      endDate: '2026-12-20',
      isAllDay: true,
      startTime: '09:00',
      endTime: '17:00',
      audience: 'ALL',
      departmentIds: [],
      status: 'DRAFT',
    }
  })

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const toggleDepartment = (deptId) => {
    setError('')
    setForm((prev) => {
      const exists = prev.departmentIds.includes(deptId)
      return {
        ...prev,
        departmentIds: exists
          ? prev.departmentIds.filter((id) => id !== deptId)
          : [...prev.departmentIds, deptId],
      }
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await onSubmit({
        sessionId: form.sessionId,
        title: form.title.trim(),
        description: form.description.trim(),
        eventType: form.eventType,
        startDate: form.startDate,
        endDate: form.endDate,
        isAllDay: Boolean(form.isAllDay),
        startTime: form.isAllDay ? null : form.startTime,
        endTime: form.isAllDay ? null : form.endTime,
        audience: form.audience,
        departmentIds: form.departmentIds,
        status: form.status,
      })
      onClose()
    } catch (err) {
      setError(err?.message || 'Unable to save calendar event.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AdminModal
      title={mode === 'edit' ? 'Edit Draft Calendar Event' : 'Create Academic Calendar Event'}
      subtitle="College-wide academic calendar events are managed exclusively by Super Admin."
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
            form="calendar-event-form"
            disabled={submitting}
            className="rounded-md bg-abes-maroon px-4 py-2 text-xs font-semibold text-white hover:bg-abes-maroon/90 disabled:opacity-50"
          >
            {submitting ? 'Saving...' : mode === 'edit' ? 'Save Draft' : 'Create Event'}
          </button>
        </>
      }
    >
      <form id="calendar-event-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-md border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-800/60 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
              Event Title *
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => {
                setError('')
                setForm((p) => ({ ...p, title: e.target.value }))
              }}
              placeholder="e.g. Annual Tech Symposium 2026"
              className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
              Academic Session *
            </label>
            <select
              value={form.sessionId}
              onChange={(e) => setForm((p) => ({ ...p, sessionId: e.target.value }))}
              className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none"
            >
              <option value="">Select Session</option>
              {academicSessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.term})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
              Event Type *
            </label>
            <select
              value={form.eventType}
              onChange={(e) => setForm((p) => ({ ...p, eventType: e.target.value }))}
              className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none"
            >
              {EVENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
              Start Date *
            </label>
            <input
              type="date"
              value={form.startDate}
              onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))}
              className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
              End Date *
            </label>
            <input
              type="date"
              value={form.endDate}
              onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))}
              className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
              Audience
            </label>
            <select
              value={form.audience}
              onChange={(e) => setForm((p) => ({ ...p, audience: e.target.value }))}
              className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none"
            >
              {AUDIENCES.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          {mode === 'create' && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
                Initial Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none"
              >
                <option value="DRAFT">DRAFT (Super Admin only)</option>
                <option value="PUBLISHED">PUBLISHED (Visible to all)</option>
              </select>
            </div>
          )}

          <div className="sm:col-span-2">
            <label className="flex items-center gap-2 text-xs font-medium text-abes-navy">
              <input
                type="checkbox"
                checked={form.isAllDay}
                onChange={(e) => setForm((p) => ({ ...p, isAllDay: e.target.checked }))}
                className="h-4 w-4 rounded border-abes-border text-abes-maroon"
              />
              All-day event
            </label>
          </div>

          {!form.isAllDay && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
                  Start Time *
                </label>
                <input
                  type="time"
                  value={form.startTime}
                  onChange={(e) => setForm((p) => ({ ...p, startTime: e.target.value }))}
                  className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
                  End Time *
                </label>
                <input
                  type="time"
                  value={form.endTime}
                  onChange={(e) => setForm((p) => ({ ...p, endTime: e.target.value }))}
                  className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none"
                />
              </div>
            </>
          )}

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
              Department Scope (leave unchecked for college-wide)
            </label>
            <div className="flex flex-wrap gap-3 rounded-md border border-abes-border bg-abes-bg/60 p-2.5">
              {departments.map((d) => (
                <label key={d.id} className="flex items-center gap-1.5 text-xs text-abes-navy">
                  <input
                    type="checkbox"
                    checked={form.departmentIds.includes(d.id)}
                    onChange={() => toggleDepartment(d.id)}
                    className="h-3.5 w-3.5 rounded border-abes-border text-abes-maroon"
                  />
                  {d.code}
                </label>
              ))}
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Details, venue, or instructions..."
              className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none"
            />
          </div>
        </div>
      </form>
    </AdminModal>
  )
}
