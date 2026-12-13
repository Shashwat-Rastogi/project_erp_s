import { useState } from 'react'
import AdminModal from './AdminModal'

const STATUS_OPTIONS = [
  { value: 'PRESENT', label: 'PRESENT (P)' },
  { value: 'ABSENT', label: 'ABSENT (A)' },
  { value: 'EXEMPT', label: 'EXEMPT (E)' },
]

export default function AttendanceCorrectionModal({
  record,
  studentLabel,
  classLabel,
  subjectLabel,
  onClose,
  onConfirm,
}) {
  const [correctedStatus, setCorrectedStatus] = useState(record.status)
  const [reason, setReason] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const trimmed = reason.trim()
    if (!trimmed) {
      setError('A mandatory correction reason is required.')
      return
    }
    if (correctedStatus === record.status) {
      setError('Please select a different status from the current attendance value.')
      return
    }

    setSubmitting(true)
    try {
      await onConfirm({ correctedStatus, reason: trimmed })
      onClose()
    } catch (err) {
      setError(err?.message || 'Unable to apply attendance correction.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AdminModal
      title="Correct Attendance Record"
      subtitle="All attendance corrections are immutable, require a reason, and generate an audit log entry."
      onClose={onClose}
      maxWidthClass="max-w-lg"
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
            form="attendance-correction-form"
            disabled={submitting}
            className="rounded-md bg-abes-maroon px-4 py-2 text-xs font-semibold text-white hover:bg-abes-maroon/90 disabled:opacity-50"
          >
            {submitting ? 'Saving...' : 'Confirm Correction'}
          </button>
        </>
      }
    >
      <form id="attendance-correction-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-md border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-800/60 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="rounded-xl border border-abes-border bg-abes-bg/70 p-3.5 text-xs space-y-1">
          <p className="font-semibold text-abes-navy">{studentLabel}</p>
          <p className="text-abes-muted">
            {classLabel} • {subjectLabel}
          </p>
          <p className="text-abes-muted">
            Date: <span className="font-medium text-abes-navy">{record.attendanceDate}</span> •
            Current Status: <span className="font-semibold text-abes-maroon">{record.status}</span>
          </p>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
            Corrected Status *
          </label>
          <select
            value={correctedStatus}
            onChange={(e) => {
              setError('')
              setCorrectedStatus(e.target.value)
            }}
            className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-abes-muted uppercase">
            Mandatory Correction Reason *
          </label>
          <textarea
            rows={3}
            value={reason}
            onChange={(e) => {
              setError('')
              setReason(e.target.value)
            }}
            placeholder="e.g. Approved medical exemption certificate #MED-204"
            className="w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none"
          />
        </div>
      </form>
    </AdminModal>
  )
}
