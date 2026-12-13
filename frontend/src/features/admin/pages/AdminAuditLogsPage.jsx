import { useMemo, useState } from 'react'
import { Activity, ClipboardCheck, FileEdit, History, ShieldCheck } from 'lucide-react'
import { useAdminData } from '../../../hooks/useAdminData'
import AdminDataTable from '../components/AdminDataTable'
import AdminFilterBar from '../components/AdminFilterBar'
import AdminPageHeader from '../components/AdminPageHeader'

export default function AdminAuditLogsPage() {
  const { data, departments, adminAuditLogs, previewRole, loading, error } = useAdminData()

  const departmentCode = data?.identity?.departmentCode || 'ALL'

  const [search, setSearch] = useState('')
  const [actionFilter, setActionFilter] = useState('ALL')
  const [entityFilter, setEntityFilter] = useState('ALL')
  const [deptFilter, setDeptFilter] = useState('ALL')
  const [actorRoleFilter, setActorRoleFilter] = useState('ALL')
  const [sortOrder, setSortOrder] = useState('newest')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [selectedLogId, setSelectedLogId] = useState('')

  const deptMap = useMemo(() => new Map(departments.map((d) => [d.id, d])), [departments])

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = adminAuditLogs.filter((log) => {
      if (actionFilter !== 'ALL' && log.action !== actionFilter) return false
      if (entityFilter !== 'ALL' && log.entityType !== entityFilter) return false
      if (deptFilter !== 'ALL' && log.departmentId !== deptFilter) return false
      if (actorRoleFilter !== 'ALL' && log.actorRole !== actorRoleFilter) return false
      const day = log.timestamp?.slice(0, 10) || ''
      if (dateFrom && day < dateFrom) return false
      if (dateTo && day > dateTo) return false
      if (q) {
        const hay = [log.actorName, log.entityLabel, log.description, log.action, log.entityType]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    if (sortOrder === 'oldest') {
      return [...list].reverse()
    }
    return list
  }, [
    adminAuditLogs,
    actionFilter,
    entityFilter,
    deptFilter,
    actorRoleFilter,
    sortOrder,
    dateFrom,
    dateTo,
    search,
  ])

  const selectedLog = useMemo(
    () => filteredLogs.find((l) => l.id === selectedLogId) || filteredLogs[0] || null,
    [filteredLogs, selectedLogId]
  )

  const uniqueActions = useMemo(
    () => Array.from(new Set(adminAuditLogs.map((l) => l.action))).sort(),
    [adminAuditLogs]
  )
  const uniqueEntities = useMemo(
    () => Array.from(new Set(adminAuditLogs.map((l) => l.entityType))).sort(),
    [adminAuditLogs]
  )

  const summaryCards = [
    { label: 'Total Audit Entries', value: adminAuditLogs.length, icon: History },
    {
      label: 'Creates & Updates',
      value: adminAuditLogs.filter((l) => l.action === 'CREATE' || l.action === 'UPDATE').length,
      icon: FileEdit,
    },
    {
      label: 'Publishes & Archives',
      value: adminAuditLogs.filter((l) => l.action === 'PUBLISH' || l.action === 'ARCHIVE').length,
      icon: ShieldCheck,
    },
    {
      label: 'Corrections & Transfers',
      value: adminAuditLogs.filter(
        (l) => l.action === 'ATTENDANCE_CORRECTION' || l.action === 'STUDENT_TRANSFER'
      ).length,
      icon: ClipboardCheck,
    },
  ]

  const columns = [
    {
      key: 'timestamp',
      header: 'Timestamp',
      render: (row) => (
        <div>
          <p className="text-xs font-medium text-abes-navy">
            {new Date(row.timestamp).toLocaleString()}
          </p>
          <p className="text-[11px] text-abes-muted">
            {row.actorName} ({row.actorRole})
          </p>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Action & Entity',
      render: (row) => (
        <div>
          <p className="text-xs font-semibold text-abes-maroon">
            {row.action} • {row.entityType}
          </p>
          <p className="text-xs text-abes-navy">{row.entityLabel}</p>
        </div>
      ),
    },
    {
      key: 'description',
      header: 'Description',
      render: (row) => <p className="max-w-md text-xs text-abes-text">{row.description}</p>,
    },
    {
      key: 'department',
      header: 'Scope',
      render: (row) => (
        <span className="text-xs text-abes-muted">
          {row.departmentId
            ? deptMap.get(row.departmentId)?.code || row.departmentId
            : 'College-Wide'}
        </span>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Audit Logs"
        description="Super Admin-only, append-only institutional trail of administrative mutations, corrections, and publications."
        icon={History}
        previewRole={previewRole}
        departmentCode={departmentCode}
      />

      {error && (
        <div className="rounded-2xl border border-red-300 bg-red-50 px-5 py-3 text-xs font-medium text-red-700 dark:border-red-800/60 dark:bg-red-950/40 dark:text-red-300">
          {error}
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

      <AdminFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search actor, entity, or description..."
        filters={[
          {
            id: 'action',
            ariaLabel: 'Filter by action',
            value: actionFilter,
            onChange: setActionFilter,
            options: [
              { value: 'ALL', label: 'All Actions' },
              ...uniqueActions.map((a) => ({ value: a, label: a })),
            ],
          },
          {
            id: 'entity',
            ariaLabel: 'Filter by entity type',
            value: entityFilter,
            onChange: setEntityFilter,
            options: [
              { value: 'ALL', label: 'All Entities' },
              ...uniqueEntities.map((e) => ({ value: e, label: e })),
            ],
          },
          {
            id: 'department',
            ariaLabel: 'Filter by department',
            value: deptFilter,
            onChange: setDeptFilter,
            options: [
              { value: 'ALL', label: 'All Scopes' },
              ...departments.map((d) => ({ value: d.id, label: `${d.code} — ${d.name}` })),
            ],
          },
          {
            id: 'actorRole',
            ariaLabel: 'Filter by actor role',
            value: actorRoleFilter,
            onChange: setActorRoleFilter,
            options: [
              { value: 'ALL', label: 'All Actor Roles' },
              { value: 'SUPER_ADMIN', label: 'SUPER_ADMIN' },
              { value: 'DEPARTMENT_ADMIN', label: 'DEPARTMENT_ADMIN' },
            ],
          },
          {
            id: 'sort',
            ariaLabel: 'Sort audit logs',
            value: sortOrder,
            onChange: setSortOrder,
            options: [
              { value: 'newest', label: 'Newest First' },
              { value: 'oldest', label: 'Oldest First' },
            ],
          },
        ]}
      >
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            aria-label="Audit date from"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="rounded-md border border-abes-border bg-abes-bg px-2.5 py-1.5 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none"
          />
          <input
            type="date"
            aria-label="Audit date to"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="rounded-md border border-abes-border bg-abes-bg px-2.5 py-1.5 text-xs text-abes-navy focus:border-abes-maroon focus:outline-none"
          />
        </div>
      </AdminFilterBar>

      <AdminDataTable
        columns={columns}
        rows={filteredLogs}
        selectedRowId={selectedLog?.id}
        onRowClick={(row) => setSelectedLogId(row.id)}
        loading={loading}
        emptyMessage="No audit log entries match the active filters."
      />

      {selectedLog && (
        <section className="rounded-2xl border border-abes-border bg-abes-surface p-6 shadow-xs">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-abes-maroon" />
            <h3 className="text-base font-semibold text-abes-navy">
              Audit Entry Detail — {selectedLog.action} ({selectedLog.entityType})
            </h3>
          </div>
          <p className="mt-1 text-xs text-abes-muted">
            {selectedLog.description} • {new Date(selectedLog.timestamp).toLocaleString()}
          </p>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-abes-border bg-abes-bg/60 p-3.5">
              <p className="text-[11px] font-semibold text-abes-muted uppercase">Previous Value</p>
              <pre className="mt-2 overflow-x-auto text-xs text-abes-navy">
                {selectedLog.previousValue
                  ? JSON.stringify(selectedLog.previousValue, null, 2)
                  : 'None (initial creation)'}
              </pre>
            </div>
            <div className="rounded-xl border border-abes-border bg-abes-bg/60 p-3.5">
              <p className="text-[11px] font-semibold text-abes-muted uppercase">New Value</p>
              <pre className="mt-2 overflow-x-auto text-xs text-abes-navy">
                {selectedLog.newValue
                  ? JSON.stringify(selectedLog.newValue, null, 2)
                  : 'None (removed)'}
              </pre>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
