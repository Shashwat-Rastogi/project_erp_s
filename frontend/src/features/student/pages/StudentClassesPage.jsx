import { BookOpen, Clock, MapPin, UserCheck } from 'lucide-react'
import { useStudentData } from '../../../hooks/useStudentData'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']

export default function StudentClassesPage() {
  const { data, loading } = useStudentData()

  if (loading || !data) {
    return (
      <div className="rounded-2xl border border-abes-border bg-abes-surface p-8 text-sm text-abes-muted shadow-xs">
        Loading weekly timetable...
      </div>
    )
  }

  const { timetable, meta } = data
  const scheduleByDay = timetable?.scheduleByDay ?? {}

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-abes-border bg-abes-surface p-6 shadow-xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-abes-bg text-abes-maroon">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-abes-navy">Weekly Class Timetable</h2>
              <p className="text-xs text-abes-muted">
                {meta.section} • Lab Group {meta.labGroup} • Elective {meta.electiveCode}
                {meta.electiveName ? ` (${meta.electiveName})` : ''} • w.e.f.{' '}
                {meta.timetableEffectiveFrom}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-abes-bg px-3 py-1 font-medium text-abes-navy">
              Room: {meta.classroom}
            </span>
            <span className="rounded-full bg-abes-bg px-3 py-1 font-medium text-abes-muted">
              Lunch: 1.10–2.00
            </span>
          </div>
        </div>
      </section>

      <div className="space-y-4">
        {DAYS.map((day) => {
          const slots = scheduleByDay[day] ?? []
          return (
            <section
              key={day}
              className="rounded-2xl border border-abes-border bg-abes-surface p-5 shadow-xs"
            >
              <h3 className="text-base font-semibold text-abes-navy">{day}</h3>

              {slots.length === 0 ? (
                <p className="mt-2 text-xs text-abes-muted">No classes scheduled.</p>
              ) : (
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {slots.map((slot) => (
                    <div
                      key={`${day}-${slot.period}`}
                      className={`rounded-xl border p-3.5 ${
                        slot.type === 'Empty'
                          ? 'border-dashed border-abes-border bg-abes-bg/30'
                          : 'border-abes-border bg-abes-bg/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-abes-maroon">
                          {slot.code ? `P${slot.period} • ${slot.code}` : `P${slot.period}`}
                        </span>
                        <span className="inline-flex items-center gap-1 text-abes-muted">
                          <Clock className="h-3 w-3" />
                          {slot.time}
                        </span>
                      </div>

                      <p className="mt-1 text-sm font-medium text-abes-text">{slot.subject}</p>

                      {slot.faculty && (
                        <p className="mt-1.5 flex items-center gap-1 text-xs text-abes-muted">
                          <UserCheck className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{slot.faculty}</span>
                        </p>
                      )}

                      {slot.room && (
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-abes-muted">
                          <MapPin className="h-3.5 w-3.5 shrink-0" />
                          <span>{slot.room}</span>
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
}
