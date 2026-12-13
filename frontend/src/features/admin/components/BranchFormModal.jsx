import { useState } from 'react'
import AdminModal from './AdminModal'

export default function BranchFormModal({
  initialBranch,
  departments = [],
  defaultDepartmentId = '',
  onClose,
  onSubmit,
}) {
  const isEditing = Boolean(initialBranch)
  const [departmentId, setDepartmentId] = useState(
    initialBranch?.departmentId || defaultDepartmentId || departments[0]?.id || ''
  )
  const [code, setCode] = useState(initialBranch?.code || '')
  const [name, setName] = useState(initialBranch?.name || '')
  const [durationYears, setDurationYears] = useState(String(initialBranch?.durationYears ?? 4))
  const [isActive, setIsActive] = useState(initialBranch?.isActive ?? true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    const trimmedCode = code.trim().toUpperCase()
    const trimmedName = name.trim()
    const parsedDuration = Number(durationYears)

    if (!departmentId) {
      setError('Please select a parent department.')
      return
    }
    if (!trimmedCode) {
      setError('Branch code is required.')
      return
    }
    if (!trimmedName) {
      setError('Branch name is required.')
      return
    }
    if (!Number.isInteger(parsedDuration) || parsedDuration < 1 || parsedDuration > 10) {
      setError('Duration must be a whole number between 1 and 10 years.')
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({
        departmentId,
        code: trimmedCode,
        name: trimmedName,
        durationYears: parsedDuration,
        isActive,
      })
      onClose()
    } catch (err) {
      setError(err?.message || 'Unable to save branch.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AdminModal
      title={isEditing ? `Edit Branch (${initialBranch.code})` : 'Create Branch / Program'}
      subtitle="Branches belong to a department and define degree programs."
      onClose={onClose}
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
            form="branch-form"
            disabled={submitting}
            className="rounded-md bg-abes-maroon px-5 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Branch'}
          </button>
        </>
      }
    >
      <form id="branch-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div
            role="alert"
            className="rounded-md border border-red-300 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700"
          >
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-abes-navy">Department *</label>
          <select
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
            className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs font-semibold text-abes-navy focus:border-abes-maroon focus:outline-none"
          >
            {departments.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {dept.code} — {dept.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-abes-navy">Branch Code *</label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g., BTECH-CSE-AI"
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text uppercase focus:border-abes-maroon focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-abes-navy">Duration (Years) *</label>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={durationYears}
              onChange={(e) => setDurationYears(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder="4"
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text focus:border-abes-maroon focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-abes-navy">Branch Name *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., B.Tech Computer Science (AI & ML)"
            className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text focus:border-abes-maroon focus:outline-none"
          />
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-abes-navy">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="accent-abes-maroon"
          />
          Branch is active
        </label>
      </form>
    </AdminModal>
  )
}
