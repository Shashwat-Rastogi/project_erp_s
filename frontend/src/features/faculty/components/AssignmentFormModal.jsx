import { useState } from 'react'
import { FileUp, X } from 'lucide-react'
import { validateAssignmentFile } from '../../../lib/fileValidation'

function toLocalDateTimeInput(isoString) {
  if (!isoString) return ''
  const d = new Date(isoString)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default function AssignmentFormModal({
  initialAssignment,
  facultyAssignments = [],
  facultyName,
  hasSubmissions = false,
  onClose,
  onSubmit,
}) {
  const isEditing = Boolean(initialAssignment)
  const isLockedPublished = Boolean(initialAssignment?.status === 'published' && hasSubmissions)

  const defaultAssignKey = initialAssignment
    ? `${initialAssignment.section}::${initialAssignment.subjectCode}`
    : facultyAssignments[0]
      ? `${facultyAssignments[0].section}::${facultyAssignments[0].subjectCode}`
      : ''

  const [title, setTitle] = useState(initialAssignment?.title || '')
  const [description, setDescription] = useState(initialAssignment?.description || '')
  const [instructions, setInstructions] = useState(initialAssignment?.instructions || '')
  const [assignmentKey, setAssignmentKey] = useState(defaultAssignKey)
  const [deadlineInput, setDeadlineInput] = useState(
    toLocalDateTimeInput(initialAssignment?.deadline) || ''
  )
  const [maxMarks, setMaxMarks] = useState(String(initialAssignment?.maxMarks ?? 20))
  const [allowResubmission, setAllowResubmission] = useState(
    initialAssignment?.allowResubmission ?? true
  )
  const [allowLateSubmission, setAllowLateSubmission] = useState(
    initialAssignment?.allowLateSubmission ?? true
  )
  const [validatedFile, setValidatedFile] = useState(null)
  const [fileError, setFileError] = useState('')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0]
    setFileError('')
    setValidatedFile(null)
    if (!file) return

    const result = await validateAssignmentFile(file)
    if (!result.valid) {
      setFileError(result.error)
      event.target.value = ''
      return
    }
    setValidatedFile(result)
  }

  const handleSave = async (targetStatus) => {
    setFormError('')
    if (!title.trim()) {
      setFormError('Assignment title is required.')
      return
    }
    if (!assignmentKey) {
      setFormError('Please select an assigned class and subject.')
      return
    }
    if (!deadlineInput) {
      setFormError('Please select a deadline date and time.')
      return
    }
    const parsedMarks = Number(maxMarks)
    if (!Number.isFinite(parsedMarks) || parsedMarks <= 0 || parsedMarks > 500) {
      setFormError('Maximum marks must be between 1 and 500.')
      return
    }
    if (isLockedPublished && parsedMarks < initialAssignment.maxMarks) {
      setFormError(
        `Cannot reduce max marks below ${initialAssignment.maxMarks} because submissions exist.`
      )
      return
    }

    const selectedAssign = facultyAssignments.find(
      (a) => `${a.section}::${a.subjectCode}` === assignmentKey
    )
    if (!selectedAssign) {
      setFormError('Invalid class/subject selection.')
      return
    }

    setSubmitting(true)
    try {
      await onSubmit(
        {
          title: title.trim(),
          description: description.trim(),
          instructions: instructions.trim(),
          section: selectedAssign.section,
          group: selectedAssign.group || 'All',
          subjectCode: selectedAssign.subjectCode,
          subjectName: selectedAssign.subjectName,
          facultyName,
          deadline: new Date(deadlineInput).toISOString(),
          maxMarks: parsedMarks,
          status: targetStatus,
          allowResubmission,
          allowLateSubmission,
        },
        validatedFile
      )
      onClose()
    } catch (err) {
      setFormError(err?.message || 'Unable to save assignment.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Edit Assignment' : 'Create Assignment'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-abes-border bg-abes-surface p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-abes-border pb-3">
          <div>
            <h3 className="text-lg font-semibold text-abes-navy">
              {isEditing ? 'Edit Assignment' : 'Create New Assignment'}
            </h3>
            {isLockedPublished && (
              <p className="mt-0.5 text-xs text-amber-700 dark:text-amber-400">
                Submissions exist: class/subject and reducing max marks are locked for safety.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-md p-1.5 text-abes-muted hover:bg-abes-bg hover:text-abes-navy"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {formError && (
            <div
              role="alert"
              className="rounded-md border border-red-300 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700"
            >
              {formError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-abes-navy">Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Inheritance & Polymorphism Lab"
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text focus:border-abes-maroon focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-abes-navy">
                Assigned Class &amp; Subject *
              </label>
              <select
                value={assignmentKey}
                disabled={isLockedPublished}
                onChange={(e) => setAssignmentKey(e.target.value)}
                className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs font-semibold text-abes-navy focus:border-abes-maroon focus:outline-none disabled:opacity-60"
              >
                {facultyAssignments.map((a) => {
                  const key = `${a.section}::${a.subjectCode}`
                  return (
                    <option key={a.id} value={key}>
                      {a.section} • {a.subjectCode} — {a.subjectName}
                    </option>
                  )
                })}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-abes-navy">Maximum Marks *</label>
              <input
                type="number"
                min={isLockedPublished ? initialAssignment.maxMarks : 1}
                max={500}
                value={maxMarks}
                onChange={(e) => setMaxMarks(e.target.value)}
                className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text focus:border-abes-maroon focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-abes-navy">
                Deadline (Date &amp; Time) *
              </label>
              <input
                type="datetime-local"
                value={deadlineInput}
                onChange={(e) => setDeadlineInput(e.target.value)}
                className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs font-medium text-abes-text focus:border-abes-maroon focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-abes-navy">
                Attachment (PDF or DOCX, max 10 MB)
              </label>
              <label className="mt-1 flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-abes-border bg-abes-bg px-3 py-2 text-xs text-abes-muted hover:border-abes-maroon">
                <FileUp className="h-4 w-4 shrink-0 text-abes-maroon" />
                <span className="truncate">
                  {validatedFile?.sanitizedName ||
                    initialAssignment?.attachment?.fileName ||
                    'Choose PDF / DOCX file'}
                </span>
                <input
                  type="file"
                  accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              {fileError && (
                <p className="mt-1 text-[11px] font-medium text-red-600">{fileError}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-abes-navy">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief overview of the assignment..."
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text focus:border-abes-maroon focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-abes-navy">Instructions</label>
            <textarea
              rows={3}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Formatting, deliverables, and submission instructions..."
              className="mt-1 w-full rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-sm text-abes-text focus:border-abes-maroon focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-6 pt-1 text-xs font-medium text-abes-navy">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={allowResubmission}
                onChange={(e) => setAllowResubmission(e.target.checked)}
                className="accent-abes-maroon"
              />
              Allow student resubmission
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={allowLateSubmission}
                onChange={(e) => setAllowLateSubmission(e.target.checked)}
                className="accent-abes-maroon"
              />
              Allow late submission (flagged)
            </label>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-abes-border pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-abes-border bg-abes-bg px-4 py-2 text-xs font-semibold text-abes-muted hover:text-abes-navy"
          >
            Cancel
          </button>
          {(!isEditing || initialAssignment?.status === 'draft') && (
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleSave('draft')}
              className="rounded-md border border-abes-navy bg-abes-surface px-4 py-2 text-xs font-semibold text-abes-navy hover:bg-abes-bg disabled:opacity-50"
            >
              Save as Draft
            </button>
          )}
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleSave('published')}
            className="rounded-md bg-abes-maroon px-5 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            {submitting
              ? 'Saving...'
              : isEditing && initialAssignment?.status === 'published'
                ? 'Save Changes'
                : 'Publish Assignment'}
          </button>
        </div>
      </div>
    </div>
  )
}
