import { useState } from 'react'
import AdminModal from './AdminModal'

export default function AcademicSessionModal({ initialSession, onClose, onSubmit }) {
  const isEditing = Boolean(initialSession)
  const [name, setName] = useState(initialSession?.name || '')
  const [startYear, setStartYear] = useState(String(initialSession?.startYear ?? 2026))
  const [endYear, setEndYear] = useState(String(initialSession?.endYear ?? 2027))
  const [term, setTerm] = useState(initialSession?.term || 'ODD')
  const [startDate, setStartDate] = useState(initialSession?.startDate || '')
  const [endDate, setEndDate] = useState(initialSession?.endDate || '')
  const [isActive, setIsActive] = useState(initialSession?.isActive ?? true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    const parsedStart = Number(startYear)
    const parsedEnd = Number(endYear)

    if (!name.trim()) {
      setError('Session name is required.')
      return
    }
    if (!Number.isInteger(parsedStart) || parsedStart < 2000 || parsedStart > 2100) {
      setError('Start year must be a valid 4-digit year.')
      return
    }
    if (!Number.isInteger(parsedEnd) || parsedEnd <= parsedStart) {
      setError('End year must be greater than start year.')
      return
    }
    if (!startDate || !endDate || new Date(endDate) <= new Date(startDate)) {
      setError('End date must be after start date.')
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({
        name: name.trim(),
        startYear: parsedStart,
        endYear: parsedEnd,
        term,
        startDate,
        endDate,
        isActive,
      })
      onClose()
    } catch (err) {
      setError(err?.message || 'Unable to save academic session.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AdminModal
      title={
        isEditing
          ? `Edit Academic Session (${initialSession.name} ${initialSession.term})`
          : 'Create Academic Session'
      }
      subtitle="Academic sessions group semester class offerings and preserve historical records."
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
            form="academic-session-form"
            disabled={submitting}
            className="rounded-md bg-abes-maroon px-5 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Session'}
          </button>
        </>
      }
    >
      <form id="academic-session-form" onSubmit={handleSubmit} className="space-y-4">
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
            <label className="block text-xs font-semibold text-abes-navy">Session Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., 2026-27"
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text focus:border-abes-maroon focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-abes-navy">Term *</label>
            <select
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs font-semibold text-abes-navy focus:border-abes-maroon focus:outline-none"
            >
              <option value="ODD">ODD</option>
              <option value="EVEN">EVEN</option>
              <option value="FULL_YEAR">FULL_YEAR</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-abes-navy">Start Year *</label>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={startYear}
              onChange={(e) => setStartYear(e.target.value.replace(/[^0-9]/g, ''))}
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text focus:border-abes-maroon focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-abes-navy">End Year *</label>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={endYear}
              onChange={(e) => setEndYear(e.target.value.replace(/[^0-9]/g, ''))}
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text focus:border-abes-maroon focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-abes-navy">Start Date *</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs font-medium text-abes-text focus:border-abes-maroon focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-abes-navy">End Date *</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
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
          Session is active
        </label>
      </form>
    </AdminModal>
  )
}
