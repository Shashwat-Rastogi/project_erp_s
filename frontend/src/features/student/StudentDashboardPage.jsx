import { Calendar, Newspaper } from 'lucide-react'
import { useStudentData } from '../../hooks/useStudentData'
import AcademicPerformanceCard from './components/AcademicPerformanceCard'
import AttendanceSummaryCard from './components/AttendanceSummaryCard'
import ClassesForDayCard from './components/ClassesForDayCard'

const EMPTY_PLACEHOLDERS = [
  {
    id: 'calendar',
    title: 'My Calendar',
    description: 'Upcoming academic events and deadlines will appear here.',
    icon: Calendar,
  },
  {
    id: 'news',
    title: 'News & Updates',
    description: 'Campus announcements and department notices will appear here.',
    icon: Newspaper,
  },
]

export default function StudentDashboardPage() {
  const { data, loading } = useStudentData()

  if (loading || !data) {
    return (
      <div className="rounded-2xl border border-abes-border bg-abes-surface p-8 text-sm text-abes-muted shadow-xs">
        Loading student dashboard...
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-abes-border bg-abes-surface p-6 shadow-xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-abes-bg px-3 py-1 text-xs font-medium text-abes-navy">
              <span className="h-2 w-2 rounded-full bg-abes-gold" />
              {data.meta.semester} • {data.meta.section} (Group {data.meta.labGroup})
            </span>
            <h2 className="mt-3 text-xl font-semibold text-abes-navy sm:text-2xl">
              Welcome back, Student
            </h2>
            <p className="mt-1 text-sm text-abes-muted">
              Academic overview for {data.meta.session}. Elective: {data.meta.electiveCode}
              {data.meta.electiveName ? ` — ${data.meta.electiveName}` : ''}.
            </p>
          </div>
        </div>
      </section>

      <section
        aria-label="Primary dashboard sections"
        className="grid grid-cols-1 gap-6 lg:grid-cols-2"
      >
        <ClassesForDayCard timetable={data.timetable} meta={data.meta} />
        <AttendanceSummaryCard attendance={data.attendance} />
      </section>

      <AcademicPerformanceCard results={data.results} />

      <section aria-label="Upcoming modules" className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {EMPTY_PLACEHOLDERS.map((section) => {
          const Icon = section.icon
          return (
            <article
              key={section.id}
              className="flex flex-col justify-between rounded-2xl border border-abes-border bg-abes-surface p-6 shadow-xs"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold text-abes-navy">{section.title}</h3>
                  <p className="mt-1 text-sm text-abes-muted">{section.description}</p>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-abes-bg text-abes-maroon">
                  <Icon className="h-5 w-5" />
                </div>
              </div>

              <div className="mt-6 flex items-center justify-center rounded-xl border border-dashed border-abes-border bg-abes-bg/60 py-10">
                <span className="text-xs font-medium text-abes-muted">
                  No data available — awaiting calendar / notice feed
                </span>
              </div>
            </article>
          )
        })}
      </section>
    </div>
  )
}
