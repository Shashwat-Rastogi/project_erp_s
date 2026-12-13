import { Link } from 'react-router'
import { ArrowRight, BookOpen, Clock, MapPin, Users } from 'lucide-react'
import {
  TYPE_STYLES,
  getSlotTimingStatus,
  mergeConsecutiveSlots,
} from '../../../lib/timetableUtils'
import DemoDataBadge from './DemoDataBadge'

export default function FacultyTodayTimetableCard({ timetable, isDemoData }) {
  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' })
  const rawClasses = timetable?.scheduleByDay?.[todayName] ?? []
  const mergedClasses = mergeConsecutiveSlots(rawClasses)

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-abes-border bg-abes-surface p-6 shadow-xs">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-abes-navy">
                Today&apos;s Teaching Schedule
              </h3>
              <span className="rounded-md bg-abes-gold/20 px-2 py-0.5 text-xs font-semibold text-abes-navy">
                {todayName}
              </span>
              <DemoDataBadge visible={isDemoData} />
            </div>
            <p className="mt-1 text-xs text-abes-muted">
              Complete teaching schedule for today across your assigned sections
            </p>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-abes-bg text-abes-maroon">
            <BookOpen className="h-5 w-5" />
          </div>
        </div>

        {mergedClasses.length === 0 ? (
          <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-abes-border bg-abes-bg/60 px-4 py-12 text-center">
            <p className="text-sm font-medium text-abes-navy">No classes scheduled today</p>
            <p className="mt-1 text-xs text-abes-muted">
              {todayName} has no assigned teaching sessions. View the full weekly timetable for
              Monday–Friday classes.
            </p>
          </div>
        ) : (
          <ul className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {mergedClasses.map((slot) => {
              const style = TYPE_STYLES[slot.type] || TYPE_STYLES.Theory
              const status = getSlotTimingStatus(slot.time, true)
              const periodLabel =
                slot.span > 1 ? `P${slot.startPeriod}–P${slot.endPeriod}` : `P${slot.startPeriod}`

              return (
                <li
                  key={`${slot.startPeriod}-${slot.code}-${slot.section}`}
                  className={`rounded-xl bg-abes-bg/70 p-4 transition-shadow hover:shadow-2xs ${style.border} ${
                    status === 'live' ? 'ring-1 ring-abes-maroon/30' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-semibold text-abes-maroon">
                        {periodLabel} • {slot.code}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${style.badge}`}
                      >
                        {slot.type}
                        {slot.span > 1 ? ` • ${slot.span} hrs` : ''}
                      </span>
                      {status === 'live' && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-abes-maroon px-2 py-0.5 text-[10px] font-semibold text-white">
                          <span className="h-1.5 w-1.5 rounded-full bg-abes-gold" />
                          Now
                        </span>
                      )}
                      {status === 'upcoming' && (
                        <span className="rounded-md bg-abes-surface px-2 py-0.5 text-[10px] font-semibold text-abes-navy">
                          Upcoming
                        </span>
                      )}
                    </div>

                    <span className="inline-flex items-center gap-1 text-xs font-medium text-abes-muted">
                      <Clock className="h-3.5 w-3.5" />
                      {slot.time}
                    </span>
                  </div>

                  <p className="mt-1.5 text-sm font-semibold text-abes-navy">{slot.subject}</p>

                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-abes-muted">
                    <span className="inline-flex items-center gap-1 font-medium text-abes-text">
                      <Users className="h-3.5 w-3.5 text-abes-maroon" />
                      {slot.section}
                    </span>
                    {slot.room && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {slot.room}
                      </span>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-abes-border pt-3 text-xs">
        <span className="text-abes-muted">
          {mergedClasses.length} session{mergedClasses.length === 1 ? '' : 's'} today
        </span>
        <Link
          to="/faculty/classes"
          className="inline-flex items-center gap-1 font-medium text-abes-maroon hover:underline"
        >
          View Full Timetable
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  )
}
