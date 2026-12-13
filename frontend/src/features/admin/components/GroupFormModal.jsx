import { useState } from 'react'
import AdminModal from './AdminModal'

export default function GroupFormModal({ initialGroup, sectionCode, onClose, onSubmit }) {
  const isEditing = Boolean(initialGroup)
  const [name, setName] = useState(initialGroup?.name || '')
  const [isActive, setIsActive] = useState(initialGroup?.isActive ?? true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    const trimmed = name.trim().toUpperCase()
    if (!trimmed) {
      setError('Group name is required.')
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({ name: trimmed, isActive })
      onClose()
    } catch (err) {
      setError(err?.message || 'Unable to save group.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AdminModal
      title={isEditing ? `Rename Group (${initialGroup.name})` : `Add Group to ${sectionCode}`}
      subtitle="Groups partition a class section for practical labs and batches (e.g., G1, G2)."
      onClose={onClose}
      maxWidthClass="max-w-md"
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
            form="group-form"
            disabled={submitting}
            className="rounded-md bg-abes-maroon px-5 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Group'}
          </button>
        </>
      }
    >
      <form id="group-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div
            role="alert"
            className="rounded-md border border-red-300 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700"
          >
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-abes-navy">Group Name *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., G1, G2, G3"
            className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text uppercase focus:border-abes-maroon focus:outline-none"
          />
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-abes-navy">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="accent-abes-maroon"
          />
          Group is active
        </label>
      </form>
    </AdminModal>
  )
}
