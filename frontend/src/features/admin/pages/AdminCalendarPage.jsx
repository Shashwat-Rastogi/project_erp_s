import { useMemo, useState } from 'react'
import {
  Archive,
  Calendar,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  FileText,
  List,
  Plus,
  Send,
  Trash2,
} from 'lucide-react'
import { useAdminData } from '../../../hooks/useAdminData'
import AdminFilterBar from '../components/AdminFilterBar'
import AdminPageHeader from '../components/AdminPageHeader'
import CalendarEventModal from '../components/CalendarEventModal'
import ConfirmActionModal from '../components/ConfirmActionModal'

const EVENT_TYPES = [
  'HOLIDAY',
  'EXAMINATION',
  'ACADEMIC_EVENT',
  'REGISTRATION',
  'DEADLINE',
  'WORKSHOP',
  'OTHER',
]

export default function AdminCalendarPage() {
  const {
    data,
    departments,
    academicSessions,
    academicCalendarEvents,
    previewRole,
    loading,
    error,
    createAcademicCalendarEvent,
    updateAcademicCalendarEvent,
    setAcademicCalendarEventStatus,
    deleteAcademicCalendarDraft,
  } = useAdminData()

  const isSuperAdmin = previewRole === 'SUPER_ADMIN'
  const departmentCode = data?.identity?.departmentCode || (isSuperAdmin ? 'ALL' : 'CSE')

  const [viewMode, setViewMode] = useState('LIST')
  const [monthCursor, setMonthCursor] = useState(() => new Date(2026, 11, 1))
  const [search, setSearch] = useState('')
  const [sessionFilter, setSessionFilter] = useState('ALL')
  const [typeFilter, setTypeFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')

  const [selectedEventId, setSelectedEventId] = useState('')
  const [eventModal, setEventModal] = useState(null)
  const [confirmState, setConfirmState] = useState(null)
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState({ type: '', text: '' })

  const sessionMap = useMemo(
    () => new Map(academicSessions.map((s) => [s.id, s])),
    [academicSessions]
  )

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase()
    return academicCalendarEvents
      .filter((evt) => {
        if (sessionFilter !== 'ALL' && evt.sessionId !== sessionFilter) return false
        if (typeFilter !== 'ALL' && evt.eventType !== typeFilter) return false
        if (isSuperAdmin && statusFilter !== 'ALL' && evt.status !== statusFilter) return false
        if (q) {
          const hay = [evt.title, evt.description, evt.eventType, evt.audience]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()
          if (!hay.includes(q)) return false
        }
        return true
      })
      .sort((a, b) => a.startDate.localeCompare(b.startDate))
  }, [academicCalendarEvents, sessionFilter, typeFilter, isSuperAdmin, statusFilter, search])

  const selectedEvent = useMemo(
    () => filteredEvents.find((e) => e.id === selectedEventId) || filteredEvents[0] || null,
    [filteredEvents, selectedEventId]
  )

  const upcomingEvents = useMemo(
    () => filteredEvents.filter((e) => e.status === 'PUBLISHED').slice(0, 5),
    [filteredEvents]
  )

  const monthCells = useMemo(() => {
    const year = monthCursor.getFullYear()
    const month = monthCursor.getMonth()
    const firstDay = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const cells = []
    for (let i = 0; i < firstDay; i += 1) cells.push(null)
    for (let d = 1; d <= daysInMonth; d += 1) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      const dayEvents = filteredEvents.filter((e) => e.startDate <= iso && e.endDate >= iso)
      cells.push({ day: d, iso, events: dayEvents })
    }
    return cells
  }, [monthCursor, filteredEvents])

  const handleConfirmedAction = async () => {
    if (!confirmState) return
    setBusy(true)
    setFeedback({ type: '', text: '' })
    try {
      if (confirmState.kind === 'DELETE_DRAFT') {
        await deleteAcademicCalendarDraft(confirmState.event.id)
        setFeedback({ type: 'success', text: 'Draft calendar event removed.' })
      } else {
        await setAcademicCalendarEventStatus(confirmState.event.id, confirmState.nextStatus)
        setFeedback({
          type: 'success',
          text: `Calendar event "${confirmState.event.title}" marked ${confirmState.nextStatus}.`,
        })
      }
      setConfirmState(null)
    } catch (err) {
      setFeedback({ type: 'error', text: err?.message || 'Unable to update calendar event.' })
    } finally {
      setBusy(false)
    }
  }

  const summaryCards = [
    { label: 'Visible Events', value: filteredEvents.length, icon: Calendar },
    {
      label: 'Published',
      value: filteredEvents.filter((e) => e.status === 'PUBLISHED').length,
      icon: CheckCircle2,
    },
    ...(isSuperAdmin
      ? [
          {
            label: 'Drafts',
            value: filteredEvents.filter((e) => e.status === 'DRAFT').length,
            icon: FileText,
          },
          {
            label: 'Archived',
            value: filteredEvents.filter((e) => e.status === 'ARCHIVED').length,
            icon: Archive,
          },
        ]
      : []),
  ]

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Academic Calendar"
        description="College-wide academic milestones, examination windows, and institutional holidays."
        icon={Calendar}
        previewRole={previewRole}
        departmentCode={departmentCode}
        viewOnly={!isSuperAdmin}
        actions={
          isSuperAdmin ? (
            <button
              type="button"
              onClick={() => setEventModal({ mode: 'create', event: null })}
              className="inline-flex items-center gap-1.5 rounded-md bg-abes-maroon px-3.5 py-2 text-xs font-semibold text-white hover:bg-abes-maroon/90"
            >
              <Plus className="h-4 w-4" />
              Add Calendar Event
            </button>
          ) : null
        }
      />

      {!isSuperAdmin && (
        <div className="rounded-2xl border border-abes-border bg-abes-surface px-5 py-3 text-xs text-abes-muted shadow-xs">
          Academic Calendar is controlled exclusively by Super Admin. Department Admin has view-only
          access to published calendar events.
        </div>
      )}

      {(error || feedback.text) && (
        <div
          className={`rounded-2xl border px-5 py-3 text-xs font-medium ${
            error || feedback.type === 'error'
              ? 'border-red-300 bg-red-50 text-red-700 dark:border-red-800/60 dark:bg-red-950/40 dark:text-red-300'
              : 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300'
          }`}
        >
          {error || feedback.text}
        </div>
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon
          return (
            <article
              key={card.label}
              className="rounded-2xl border border-abes-border bg-abes-surface p-5 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-abes-muted">{card.label}</span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-abes-bg text-abes-maroon">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-abes-navy">{card.value}</p>
            </article>
          )
        })}
      </section>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setViewMode('LIST')}
          className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold ${
            viewMode === 'LIST'
              ? 'bg-abes-maroon text-white'
              : 'border border-abes-border bg-abes-surface text-abes-navy'
          }`}
        >
          <List className="h-3.5 w-3.5" />
          Event List
        </button>
        <button
          type="button"
          onClick={() => setViewMode('MONTH')}
          className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold ${
            viewMode === 'MONTH'
              ? 'bg-abes-maroon text-white'
              : 'border border-abes-border bg-abes-surface text-abes-navy'
          }`}
        >
          <CalendarDays className="h-3.5 w-3.5" />
          Monthly Calendar
        </button>
      </div>

      <AdminFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search event title or description..."
        filters={[
          {
            id: 'session',
            ariaLabel: 'Filter by academic session',
            value: sessionFilter,
            onChange: setSessionFilter,
            options: [
              { value: 'ALL', label: 'All Sessions' },
              ...academicSessions.map((s) => ({ value: s.id, label: `${s.name} (${s.term})` })),
            ],
          },
          {
            id: 'eventType',
            ariaLabel: 'Filter by event type',
            value: typeFilter,
            onChange: setTypeFilter,
            options: [
              { value: 'ALL', label: 'All Event Types' },
              ...EVENT_TYPES.map((t) => ({ value: t, label: t })),
            ],
          },
          ...(isSuperAdmin
            ? [
                {
                  id: 'status',
                  ariaLabel: 'Filter by event status',
                  value: statusFilter,
                  onChange: setStatusFilter,
                  options: [
                    { value: 'ALL', label: 'All Statuses' },
                    { value: 'PUBLISHED', label: 'Published' },
                    { value: 'DRAFT', label: 'Draft' },
                    { value: 'ARCHIVED', label: 'Archived' },
                  ],
                },
              ]
            : []),
        ]}
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          {loading ? (
            <div className="rounded-2xl border border-abes-border bg-abes-surface p-8 text-center text-sm text-abes-muted shadow-xs">
              Loading calendar events...
            </div>
          ) : viewMode === 'MONTH' ? (
            <section className="rounded-2xl border border-abes-border bg-abes-surface p-5 shadow-xs">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-abes-navy">
                  {monthCursor.toLocaleString('en-US', { month: 'long', year: 'numeric' })}
                </h3>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Previous month"
                    onClick={() =>
                      setMonthCursor((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))
                    }
                    className="rounded-md border border-abes-border bg-abes-bg p-1.5 text-abes-navy hover:border-abes-maroon"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next month"
                    onClick={() =>
                      setMonthCursor((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))
                    }
                    className="rounded-md border border-abes-border bg-abes-bg p-1.5 text-abes-navy hover:border-abes-maroon"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-abes-muted">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                  <div key={d} className="py-1">
                    {d}
                  </div>
                ))}
              </div>
              <div className="mt-1 grid grid-cols-7 gap-1.5">
                {monthCells.map((cell, idx) =>
                  cell ? (
                    <div
                      key={cell.iso}
                      className="min-h-[76px] rounded-xl border border-abes-border bg-abes-bg/50 p-1.5 text-left text-[11px]"
                    >
                      <div className="font-semibold text-abes-navy">{cell.day}</div>
                      <div className="mt-1 space-y-1">
                        {cell.events.slice(0, 2).map((evt) => (
                          <button
                            key={evt.id}
                            type="button"
                            onClick={() => setSelectedEventId(evt.id)}
                            className="block w-full truncate rounded bg-abes-maroon/15 px-1 py-0.5 text-left text-[10px] font-medium text-abes-maroon"
                          >
                            {evt.title}
                          </button>
                        ))}
                        {cell.events.length > 2 && (
                          <span className="text-[10px] text-abes-muted">
                            +{cell.events.length - 2} more
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div key={`empty-${idx}`} className="min-h-[76px]" />
                  )
                )}
              </div>
            </section>
          ) : filteredEvents.length === 0 ? (
            <div className="rounded-2xl border border-abes-border bg-abes-surface p-8 text-center text-xs text-abes-muted shadow-xs">
              No calendar events match the active filters.
            </div>
          ) : (
            <section className="space-y-3">
              {filteredEvents.map((evt) => {
                const isSelected = selectedEvent?.id === evt.id
                return (
                  <article
                    key={evt.id}
                    onClick={() => setSelectedEventId(evt.id)}
                    className={`cursor-pointer rounded-2xl border bg-abes-surface p-4 shadow-xs transition-colors ${
                      isSelected ? 'border-abes-maroon' : 'border-abes-border'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-abes-maroon">
                          {evt.eventType} • {evt.startDate}
                          {evt.endDate !== evt.startDate ? ` → ${evt.endDate}` : ''}
                          {!evt.isAllDay && evt.startTime
                            ? ` (${evt.startTime}–${evt.endTime})`
                            : ' (All Day)'}
                        </p>
                        <h3 className="mt-1 text-sm font-semibold text-abes-navy">{evt.title}</h3>
                        {evt.description && (
                          <p className="mt-1 text-xs text-abes-muted">{evt.description}</p>
                        )}
                      </div>
                      <span
                        className={`text-xs font-semibold ${
                          evt.status === 'PUBLISHED'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : evt.status === 'DRAFT'
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-abes-muted'
                        }`}
                      >
                        {evt.status}
                      </span>
                    </div>

                    {isSuperAdmin && (
                      <div
                        className="mt-3 flex flex-wrap items-center gap-2 border-t border-abes-border/70 pt-2.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {evt.status === 'DRAFT' && (
                          <>
                            <button
                              type="button"
                              onClick={() => setEventModal({ mode: 'edit', event: evt })}
                              className="inline-flex items-center gap-1 rounded-md border border-abes-border bg-abes-bg px-2.5 py-1 text-[11px] font-medium text-abes-navy hover:border-abes-maroon"
                            >
                              <Edit3 className="h-3 w-3" />
                              Edit Draft
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmState({
                                  kind: 'STATUS',
                                  event: evt,
                                  nextStatus: 'PUBLISHED',
                                  title: 'Publish Calendar Event',
                                  message:
                                    'Publishing makes this event visible to Department Admins across the college.',
                                  confirmLabel: 'Publish',
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-md bg-abes-maroon px-2.5 py-1 text-[11px] font-medium text-white hover:bg-abes-maroon/90"
                            >
                              <Send className="h-3 w-3" />
                              Publish
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmState({
                                  kind: 'DELETE_DRAFT',
                                  event: evt,
                                  title: 'Delete Draft Event',
                                  message: 'Permanently remove this unpublished draft event?',
                                  confirmLabel: 'Delete Draft',
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-md border border-abes-border bg-abes-bg px-2.5 py-1 text-[11px] font-medium text-red-600 hover:border-red-400"
                            >
                              <Trash2 className="h-3 w-3" />
                              Delete Draft
                            </button>
                          </>
                        )}
                        {evt.status === 'PUBLISHED' && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmState({
                                  kind: 'STATUS',
                                  event: evt,
                                  nextStatus: 'DRAFT',
                                  title: 'Unpublish Calendar Event',
                                  message:
                                    'Moving this event back to DRAFT hides it from Department Admins until re-published.',
                                  confirmLabel: 'Unpublish to Draft',
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-md border border-abes-border bg-abes-bg px-2.5 py-1 text-[11px] font-medium text-abes-navy hover:border-abes-maroon"
                            >
                              Unpublish
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmState({
                                  kind: 'STATUS',
                                  event: evt,
                                  nextStatus: 'ARCHIVED',
                                  title: 'Archive Calendar Event',
                                  message:
                                    'Archiving preserves this event in historical records and removes it from active calendars.',
                                  confirmLabel: 'Archive',
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-md border border-abes-border bg-abes-bg px-2.5 py-1 text-[11px] font-medium text-abes-navy hover:border-abes-maroon"
                            >
                              <Archive className="h-3 w-3" />
                              Archive
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </article>
                )
              })}
            </section>
          )}
        </div>

        <aside className="space-y-6">
          {selectedEvent && (
            <article className="rounded-2xl border border-abes-border bg-abes-surface p-5 shadow-xs">
              <h3 className="text-sm font-semibold text-abes-navy">Event Details</h3>
              <dl className="mt-3 space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-abes-muted">Title</dt>
                  <dd className="text-right font-medium text-abes-navy">{selectedEvent.title}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-abes-muted">Type</dt>
                  <dd className="font-medium text-abes-navy">{selectedEvent.eventType}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-abes-muted">Session</dt>
                  <dd className="font-medium text-abes-navy">
                    {sessionMap.get(selectedEvent.sessionId)?.name || selectedEvent.sessionId}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-abes-muted">Audience</dt>
                  <dd className="font-medium text-abes-navy">{selectedEvent.audience}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-abes-muted">Status</dt>
                  <dd className="font-semibold text-abes-navy">{selectedEvent.status}</dd>
                </div>
              </dl>
            </article>
          )}

          <article className="rounded-2xl border border-abes-border bg-abes-surface p-5 shadow-xs">
            <h3 className="text-sm font-semibold text-abes-navy">Upcoming Published Events</h3>
            <div className="mt-3 space-y-2.5">
              {upcomingEvents.length === 0 ? (
                <p className="text-xs text-abes-muted">No upcoming published events.</p>
              ) : (
                upcomingEvents.map((evt) => (
                  <div key={evt.id} className="rounded-xl bg-abes-bg/70 px-3 py-2 text-xs">
                    <p className="font-semibold text-abes-navy">{evt.title}</p>
                    <p className="mt-0.5 text-[11px] text-abes-muted">
                      {evt.startDate} • {evt.eventType}
                    </p>
                  </div>
                ))
              )}
            </div>
          </article>
        </aside>
      </div>

      {eventModal && isSuperAdmin && (
        <CalendarEventModal
          mode={eventModal.mode}
          initialEvent={eventModal.event}
          academicSessions={academicSessions}
          departments={departments}
          onClose={() => setEventModal(null)}
          onSubmit={async (payload) => {
            if (eventModal.mode === 'edit' && eventModal.event) {
              await updateAcademicCalendarEvent(eventModal.event.id, payload)
              setFeedback({ type: 'success', text: 'Draft calendar event updated.' })
            } else {
              await createAcademicCalendarEvent(payload)
              setFeedback({ type: 'success', text: 'Calendar event created.' })
            }
          }}
        />
      )}

      {confirmState && (
        <ConfirmActionModal
          title={confirmState.title}
          message={confirmState.message}
          detail={confirmState.event.title}
          confirmLabel={confirmState.confirmLabel}
          busy={busy}
          onCancel={() => setConfirmState(null)}
          onConfirm={handleConfirmedAction}
        />
      )}
    </div>
  )
}
