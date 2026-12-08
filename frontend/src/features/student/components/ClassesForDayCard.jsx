import { Link } from 'react-router'
import { ArrowRight, BookOpen, Clock, MapPin, UserCheck } from 'lucide-react'

export default function ClassesForDayCard({ timetable, meta }) {
  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' })
  const rawClasses = timetable?.scheduleByDay?.[todayName] ?? []
  const scheduledClasses = rawClasses.filter((item) => item.type !== 'Empty')

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-abes-border bg-abes-surface p-6 shadow-xs">
      <div>
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-abes-navy">Classes for the Day</h3>
              <span className="rounded-full bg-abes-bg px-2.5 py-0.5 text-xs font-medium text-abes-navy">
                {todayName}
              </span>
            </div>
            <p className="mt-1 text-xs text-abes-muted">
              {meta?.section} • Group {meta?.labGroup} • {meta?.timetableEffectiveFrom}
            </p>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-abes-bg text-abes-maroon">
            <BookOpen className="h-5 w-5" />
          </div>
        </div>

        {scheduledClasses.length === 0 ? (
          <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-abes-border bg-abes-bg/60 px-4 py-10 text-center">
            <p className="text-sm font-medium text-abes-navy">No classes scheduled today</p>
            <p className="mt-1 text-xs text-abes-muted">
              {todayName} is a non-instructional day. View the Monday–Friday schedule for full
              details.
            </p>
          </div>
        ) : (
          <ul className="mt-4 space-y-2.5">
            {scheduledClasses.slice(0, 4).map((slot) => (
              <li
                key={`${slot.period}-${slot.code}`}
                className="rounded-xl border border-abes-border bg-abes-bg/50 px-3.5 py-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-abes-maroon">{slot.code}</span>
                  <span className="inline-flex items-center gap-1 text-xs text-abes-muted">
                    <Clock className="h-3.5 w-3.5" />
                    {slot.time}
                  </span>
                </div>
                <p className="mt-0.5 text-sm font-medium text-abes-text">{slot.subject}</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-abes-muted">
                  {slot.faculty && (
                    <span className="inline-flex items-center gap-1">
                      <UserCheck className="h-3.5 w-3.5" />
                      {slot.faculty}
                    </span>
                  )}
                  {slot.room && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {slot.room}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-abes-border pt-3 text-xs">
        <span className="text-abes-muted">
          {scheduledClasses.length > 4
            ? `+${scheduledClasses.length - 4} more sessions today`
            : `${scheduledClasses.length} session${scheduledClasses.length === 1 ? '' : 's'} today`}
        </span>
        <Link
          to="/student/classes"
          className="inline-flex items-center gap-1 font-medium text-abes-maroon hover:underline"
        >
          Full timetable
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  )
}
