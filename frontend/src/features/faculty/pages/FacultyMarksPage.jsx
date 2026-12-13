import { useState } from 'react'
import { Award, CheckCircle2 } from 'lucide-react'
import { useFacultyData } from '../../../hooks/useFacultyData'
import DemoDataBadge from '../components/DemoDataBadge'

export default function FacultyMarksPage() {
  const { data, loading, saveMarks } = useFacultyData()
  const [selectedKey, setSelectedKey] = useState('')
  const [drafts, setDrafts] = useState({})
  const [statusMessage, setStatusMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [savingRoll, setSavingRoll] = useState('')

  if (loading || !data) {
    return (
      <div className="rounded-2xl border border-abes-border bg-abes-surface p-8 text-sm text-abes-muted shadow-xs">
        Loading marks register...
      </div>
    )
  }

  const { assignments = [], rosters = {}, isDemoData } = data
  const defaultAssignment = assignments[0]
  const activeKey =
    selectedKey ||
    (defaultAssignment ? `${defaultAssignment.section}::${defaultAssignment.subjectCode}` : '')
  const activeAssignment = assignments.find((a) => `${a.section}::${a.subjectCode}` === activeKey)
  const students = rosters[activeKey] ?? []

  const getStudentMarks = (student) => {
    const key = `${activeKey}::${student.rollNumber}`
    return drafts[key] ?? student.marks
  }

  const updateDraft = (rollNumber, rawValue) => {
    const num = Math.max(0, Number.parseInt(rawValue || '0', 10) || 0)
    const student = students.find((s) => s.rollNumber === rollNumber)
    const current = getStudentMarks(student)
    setDrafts((prev) => ({
      ...prev,
      [`${activeKey}::${rollNumber}`]: { ...current, obtained: num },
    }))
    setErrorMessage('')
    setStatusMessage('')
  }

  const handleSaveRow = async (student) => {
    const marks = getStudentMarks(student)
    if (marks.obtained < 0 || marks.obtained > marks.max) {
      setErrorMessage(
        `${student.fullName}: Obtained marks (${marks.obtained}) must be between 0 and ${marks.max}.`
      )
      return
    }
    setSavingRoll(student.rollNumber)
    setErrorMessage('')
    try {
      await saveMarks({
        section: activeAssignment.section,
        subjectCode: activeAssignment.subjectCode,
        studentRollNumber: student.rollNumber,
        semester: marks.semester,
        obtained: marks.obtained,
        max: marks.max,
      })
      setDrafts((prev) => {
        const copy = { ...prev }
        delete copy[`${activeKey}::${student.rollNumber}`]
        return copy
      })
      setStatusMessage(
        `Saved marks (${marks.obtained}/${marks.max}) for ${student.fullName} (${activeAssignment.section} • ${activeAssignment.subjectCode}).`
      )
    } catch (err) {
      setErrorMessage(err?.message || 'Unable to save marks.')
    } finally {
      setSavingRoll('')
    }
  }

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-abes-border bg-abes-surface p-5 shadow-xs">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-abes-bg text-abes-maroon">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-semibold text-abes-navy">Marks & Assessment</h2>
                <DemoDataBadge visible={isDemoData} />
              </div>
              <p className="text-xs text-abes-muted">
                Enter internal assessment marks — changes persist in your dev session
              </p>
            </div>
          </div>

          <select
            aria-label="Select assigned class"
            value={activeKey}
            onChange={(e) => {
              setSelectedKey(e.target.value)
              setStatusMessage('')
              setErrorMessage('')
            }}
            className="rounded-xl border border-abes-border bg-abes-bg px-3.5 py-2 text-xs font-semibold text-abes-navy focus:border-abes-maroon focus:outline-none"
          >
            {assignments.map((a) => {
              const key = `${a.section}::${a.subjectCode}`
              return (
                <option key={a.id} value={key}>
                  {a.section} • {a.subjectCode} — {a.subjectName}
                </option>
              )
            })}
          </select>
        </div>

        {statusMessage && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-abes-gold/50 bg-abes-bg px-4 py-2.5 text-xs font-medium text-abes-navy">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-abes-maroon" />
            <span>{statusMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
          >
            {errorMessage}
          </div>
        )}
      </section>

      <section className="overflow-hidden rounded-2xl border border-abes-border bg-abes-surface shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-abes-bg text-xs font-semibold text-abes-navy uppercase">
              <tr>
                <th className="px-6 py-3">Roll No</th>
                <th className="px-4 py-3">Student Name</th>
                <th className="px-4 py-3">Assessment</th>
                <th className="px-4 py-3 text-center">Obtained</th>
                <th className="px-4 py-3 text-right">Max</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-abes-border">
              {students.map((student) => {
                const marks = getStudentMarks(student)
                const isSaving = savingRoll === student.rollNumber
                const isDirty = Boolean(drafts[`${activeKey}::${student.rollNumber}`])

                return (
                  <tr key={student.rollNumber} className="hover:bg-abes-bg/40">
                    <td className="px-6 py-3 font-medium text-abes-maroon">{student.rollNumber}</td>
                    <td className="px-4 py-3 font-medium text-abes-text">{student.fullName}</td>
                    <td className="px-4 py-3 text-xs text-abes-muted">
                      {marks.semester} • {marks.assessment}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <input
                        type="number"
                        min={0}
                        max={marks.max}
                        aria-label={`Marks for ${student.fullName}`}
                        value={marks.obtained}
                        onChange={(e) => updateDraft(student.rollNumber, e.target.value)}
                        className="w-20 rounded-lg border border-abes-border bg-abes-bg px-2.5 py-1 text-center text-xs font-semibold text-abes-navy focus:border-abes-maroon focus:outline-none"
                      />
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-abes-muted">
                      {marks.max}
                    </td>
                    <td className="px-6 py-3 text-right">
                      <button
                        type="button"
                        disabled={isSaving || !isDirty}
                        onClick={() => handleSaveRow(student)}
                        className={`rounded-lg px-3 py-1 text-xs font-semibold transition-opacity ${
                          isDirty
                            ? 'bg-abes-maroon text-white hover:opacity-90'
                            : 'bg-abes-bg text-abes-muted opacity-60'
                        }`}
                      >
                        {isSaving ? 'Saving...' : isDirty ? 'Save' : 'Saved'}
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
