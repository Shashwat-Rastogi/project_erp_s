import { useState } from 'react'
import AdminModal from './AdminModal'

export default function DepartmentFormModal({ initialDepartment, onClose, onSubmit }) {
  const isEditing = Boolean(initialDepartment)
  const [code, setCode] = useState(initialDepartment?.code || '')
  const [name, setName] = useState(initialDepartment?.name || '')
  const [description, setDescription] = useState(initialDepartment?.description || '')
  const [isActive, setIsActive] = useState(initialDepartment?.isActive ?? true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    const trimmedCode = code.trim().toUpperCase()
    const trimmedName = name.trim()

    if (!trimmedCode) {
      setError('Department code is required.')
      return
    }
    if (!trimmedName) {
      setError('Department name is required.')
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({
        code: trimmedCode,
        name: trimmedName,
        description: description.trim(),
        isActive,
      })
      onClose()
    } catch (err) {
      setError(err?.message || 'Unable to save department.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AdminModal
      title={isEditing ? `Edit Department (${initialDepartment.code})` : 'Create Department'}
      subtitle="Departments organize branches, faculty, classes, and student enrollments."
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
            form="department-form"
            disabled={submitting}
            className="rounded-md bg-abes-maroon px-5 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Department'}
          </button>
        </>
      }
    >
      <form id="department-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div
            role="alert"
            className="rounded-md border border-red-300 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700"
          >
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-abes-navy">Department Code *</label>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="e.g., CSE, ME, CIVIL"
            className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text uppercase focus:border-abes-maroon focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-abes-navy">Department Name *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Computer Science & Engineering"
            className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text focus:border-abes-maroon focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-abes-navy">Description</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief overview of programs offered..."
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
          Department is active
        </label>
      </form>
    </AdminModal>
  )
}
