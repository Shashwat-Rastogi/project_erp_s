import { Award } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export default function AcademicPerformanceCard({ results }) {
  if (!results) return null

  const { completedSemesters = [], currentSemester } = results

  const sgpaChartData = completedSemesters.map((sem) => ({
    semester: sem.semester,
    sgpa: sem.sgpa,
  }))

  return (
    <article className="rounded-2xl border border-abes-border bg-abes-surface p-6 shadow-xs">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-base font-semibold text-abes-navy">Academic Performance</h3>
          <p className="mt-1 text-xs text-abes-muted">
            Published SGPA progression and {currentSemester?.semester}{' '}
            {currentSemester?.assessmentLabel} scores
          </p>
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-abes-bg text-abes-maroon">
          <Award className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="grid grid-cols-2 gap-3">
            {completedSemesters.map((sem) => (
              <div key={sem.semester} className="rounded-xl bg-abes-bg p-3.5">
                <p className="text-xs font-medium text-abes-muted">{sem.semester}</p>
                <p className="mt-1 text-2xl font-bold text-abes-navy">{sem.sgpa}</p>
                <p className="mt-0.5 text-[11px] text-abes-muted">
                  {sem.totalMarks}/{sem.maxMarks} • {sem.creditsEarned}/{sem.totalCredits} Cr
                </p>
              </div>
            ))}
          </div>

          <div className="h-44 rounded-xl border border-abes-border bg-abes-bg/40 p-3">
            <p className="mb-2 text-xs font-medium text-abes-navy">SGPA Trend (Completed Terms)</p>
            <ResponsiveContainer width="100%" height="85%">
              <BarChart data={sgpaChartData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis dataKey="semester" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis domain={[0, 10]} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="sgpa" name="SGPA" fill="#702438" radius={[6, 6, 0, 0]} barSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-semibold text-abes-navy">
              {currentSemester?.semester} — {currentSemester?.assessmentLabel} (Max{' '}
              {currentSemester?.maxMarksPerSubject})
            </h4>
            <span className="rounded-full bg-abes-bg px-2.5 py-0.5 text-[11px] font-medium text-abes-muted">
              Published {currentSemester?.publishedOn}
            </span>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {currentSemester?.subjects?.map((subj) => (
              <div
                key={subj.code}
                className="flex items-center justify-between gap-3 rounded-xl border border-abes-border bg-abes-bg/50 px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-abes-maroon">{subj.code}</p>
                  <p className="truncate text-xs text-abes-text">{subj.name}</p>
                </div>
                <div className="shrink-0 text-right">
                  <span className="text-sm font-bold text-abes-navy">{subj.obtained}</span>
                  <span className="text-xs text-abes-muted"> / {subj.max}</span>
                </div>
              </div>
            ))}
          </div>

          {currentSemester?.pendingAssessments?.length > 0 && (
            <p className="mt-3 text-xs text-abes-muted">
              Not yet published for {currentSemester.semester}:{' '}
              {currentSemester.pendingAssessments.join(', ')}.
            </p>
          )}
        </div>
      </div>
    </article>
  )
}
