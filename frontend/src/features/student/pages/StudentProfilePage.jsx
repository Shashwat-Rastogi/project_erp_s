import { useEffect, useState } from 'react'
import { getStudentProfile } from '../../../services/studentService'

export default function StudentProfilePage() {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getStudentProfile()
      .then((data) => {
        if (active) {
          setProfile(data)
          setLoading(false)
        }
      })
      .catch(() => {
        if (active) {
          setError('Unable to load student profile.')
          setLoading(false)
        }
      })
    return () => {
      active = false
    }
  }, [])

  if (loading) {
    return (
      <div className="rounded-2xl border border-abes-border bg-abes-surface p-6 text-sm text-abes-muted">
        Loading profile...
      </div>
    )
  }

  if (error || !profile) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        {error || 'Profile unavailable.'}
      </div>
    )
  }

  const fields = [
    { label: 'Full Name', value: profile.fullName },
    { label: 'Roll Number', value: profile.rollNumber },
    { label: 'Institutional Email', value: profile.email },
    { label: 'Role', value: profile.role },
    { label: 'Section', value: profile.section },
    { label: 'Lab Group', value: profile.labGroup },
    { label: 'Semester', value: profile.semester },
    { label: 'Academic Session', value: profile.session },
    { label: 'Elective Code', value: profile.electiveCode },
    { label: 'Classroom', value: profile.classroom },
  ]

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-abes-border bg-abes-surface p-6 shadow-xs">
        <p className="text-xs font-semibold tracking-wider text-abes-maroon uppercase">
          Student Record
        </p>
        <h2 className="mt-1 text-xl font-bold text-abes-navy">{profile.fullName}</h2>
        <p className="mt-1 text-sm text-abes-muted">
          {profile.rollNumber} • {profile.semester} • {profile.section}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {fields.map((field) => (
          <div
            key={field.label}
            className="rounded-2xl border border-abes-border bg-abes-surface p-4 shadow-xs"
          >
            <p className="text-xs font-semibold tracking-wide text-abes-muted uppercase">
              {field.label}
            </p>
            <p className="mt-1 text-sm font-semibold text-abes-navy">{field.value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
