import { Link } from 'react-router'
import { AlertCircle, ArrowRight, ClipboardCheck } from 'lucide-react'

export default function AttendanceSummaryCard({ attendance }) {
  if (!attendance) return null

  const { headlinePercentage, calculatedSummary, subjects = [] } = attendance
  const previewSubjects = subjects.slice(0, 4)

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-abes-border bg-abes-surface p-6 shadow-xs">
      <div>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-abes-navy">Attendance</h3>
            <p className="mt-1 text-xs text-abes-muted">
              Overall attendance & subject-wise overview
            </p>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-abes-bg text-abes-maroon">
            <ClipboardCheck className="h-5 w-5" />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-end justify-between gap-4 rounded-xl bg-abes-bg p-4">
          <div>
            <p className="text-xs font-medium text-abes-muted">Overall Attendance</p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-abes-navy">
              {headlinePercentage}%
            </p>
          </div>
          <div className="text-right text-xs text-abes-muted">
            <p className="font-medium text-abes-text">
              {calculatedSummary.present} / {calculatedSummary.totalLectures} Lectures
            </p>
            <p className="mt-0.5">{calculatedSummary.absent} absent</p>
          </div>
        </div>

        <ul className="mt-4 space-y-2">
          {previewSubjects.map((subject) => (
            <li
              key={subject.code}
              className="flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-xs hover:bg-abes-bg/60"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span className="font-semibold text-abes-navy">{subject.code}</span>
                <span className="truncate text-abes-muted">{subject.name}</span>
                {subject.verified === false && (
                  <AlertCircle
                    className="h-3.5 w-3.5 shrink-0 text-abes-gold"
                    aria-label="Requires verification"
                  />
                )}
              </div>
              <span className="shrink-0 font-semibold text-abes-text">{subject.percentage}%</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-abes-border pt-3 text-xs">
        <span className="text-abes-muted">{subjects.length} subjects tracked</span>
        <Link
          to="/student/attendance"
          className="inline-flex items-center gap-1 font-medium text-abes-maroon hover:underline"
        >
          View all subjects
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  )
}
