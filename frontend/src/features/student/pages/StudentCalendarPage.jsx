import { useEffect, useState } from 'react'
import { getStudentCalendar } from '../../../services/studentService'

export default function StudentCalendarPage() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getStudentCalendar()
      .then((list) => {
        if (active) {
          setEvents(list)
          setLoading(false)
        }
      })
      .catch(() => {
        if (active) {
          setError('Unable to load academic calendar.')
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
        Loading academic calendar...
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        {error}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-abes-border bg-abes-surface p-6 shadow-xs">
        <p className="text-xs font-semibold tracking-wider text-abes-maroon uppercase">
          Academic Schedule
        </p>
        <h2 className="mt-1 text-xl font-bold text-abes-navy">Academic Calendar</h2>
        <p className="mt-1 text-sm text-abes-muted">
          Upcoming examinations, practical evaluations, and institutional holidays.
        </p>
      </div>

      {events.length === 0 ? (
        <div className="rounded-2xl border border-abes-border bg-abes-surface p-6 text-sm text-abes-muted">
          No upcoming academic events scheduled.
        </div>
      ) : (
        <div className="space-y-3">
          {events.map((ev) => (
            <div
              key={ev.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-abes-border bg-abes-surface p-5 shadow-xs sm:flex-row sm:items-center"
            >
              <div>
                <span className="inline-block rounded-lg bg-abes-bg px-2.5 py-1 text-[11px] font-semibold text-abes-maroon uppercase">
                  {ev.category}
                </span>
                <h3 className="mt-2 text-base font-semibold text-abes-navy">
                  {ev.title}
                </h3>
                {ev.description && (
                  <p className="mt-1 text-sm text-abes-muted">{ev.description}</p>
                )}
              </div>
              <div className="text-left sm:text-right">
                <p className="text-sm font-semibold text-abes-navy">
                  {new Date(ev.eventDate).toLocaleDateString()}
                </p>
                {ev.location && (
                  <p className="mt-0.5 text-xs text-abes-muted">{ev.location}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
