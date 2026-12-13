import { useState } from 'react'
import AdminModal from './AdminModal'

export default function StudentTransferModal({
  student,
  classes = [],
  groups = [],
  onClose,
  onSubmit,
}) {
  const activeClasses = classes.filter((c) => c.isActive && c.departmentId === student.departmentId)
  const defaultTarget =
    activeClasses.find((c) => c.id !== student.classId)?.id || activeClasses[0]?.id || ''

  const [targetClassId, setTargetClassId] = useState(defaultTarget)
  const [targetGroupId, setTargetGroupId] = useState('')
  const [transferReason, setTransferReason] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const targetGroups = groups.filter((g) => g.classId === targetClassId && g.isActive)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    if (!targetClassId) {
      setError('Please select a target class.')
      return
    }
    if (!transferReason.trim()) {
      setError('Transfer reason is required.')
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({
        targetClassId,
        targetGroupId: targetGroupId || null,
        transferReason: transferReason.trim(),
      })
      onClose()
    } catch (err) {
      setError(err?.message || 'Unable to transfer student.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AdminModal
      title={`Transfer Student (${student.rollNumber})`}
      subtitle={`Current placement: ${classes.find((c) => c.id === student.classId)?.sectionCode || student.classId}${
        student.groupName ? ` (${student.groupName})` : ''
      }`}
      onClose={onClose}
      maxWidthClass="max-w-lg"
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
            form="student-transfer-form"
            disabled={submitting}
            className="rounded-md bg-abes-maroon px-5 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? 'Transferring...' : 'Confirm Transfer'}
          </button>
        </>
      }
    >
      <form id="student-transfer-form" onSubmit={handleSubmit} className="space-y-4">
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
            <label className="block text-xs font-semibold text-abes-navy">Target Class *</label>
            <select
              value={targetClassId}
              onChange={(e) => {
                setTargetClassId(e.target.value)
                setTargetGroupId('')
              }}
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs font-semibold text-abes-navy focus:border-abes-maroon focus:outline-none"
            >
              {activeClasses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.sectionCode} (Y{c.academicYear}, S{c.semester})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-abes-navy">Target Group</label>
            <select
              value={targetGroupId}
              onChange={(e) => setTargetGroupId(e.target.value)}
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs font-semibold text-abes-navy focus:border-abes-maroon focus:outline-none"
            >
              <option value="">None</option>
              {targetGroups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-abes-navy">
            Mandatory Transfer Reason *
          </label>
          <textarea
            rows={2}
            value={transferReason}
            onChange={(e) => setTransferReason(e.target.value)}
            placeholder="e.g., Section balancing / Lab group reallocation"
            className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text focus:border-abes-maroon focus:outline-none"
          />
        </div>

        <p className="rounded-md border border-abes-border bg-abes-bg/60 px-3 py-2 text-xs text-abes-muted">
          Previous enrollment history will be closed and preserved; a new active enrollment record
          will be appended atomically.
        </p>
      </form>
    </AdminModal>
  )
}
