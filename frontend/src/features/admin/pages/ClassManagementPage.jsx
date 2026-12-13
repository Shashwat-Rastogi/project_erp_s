import { useState } from 'react'
import { CalendarRange, CheckCircle2, Edit3, Layers, Plus, Users } from 'lucide-react'
import { useAdminData } from '../../../hooks/useAdminData'
import AcademicSessionModal from '../components/AcademicSessionModal'
import AdminDataTable from '../components/AdminDataTable'
import AdminFilterBar from '../components/AdminFilterBar'
import AdminPageHeader from '../components/AdminPageHeader'
import ClassFormModal from '../components/ClassFormModal'
import ConfirmActionModal from '../components/ConfirmActionModal'
import GroupFormModal from '../components/GroupFormModal'
import StatusTextBadge from '../components/StatusTextBadge'

export default function ClassManagementPage() {
  const {
    data,
    departments,
    branches,
    academicSessions,
    classes,
    groups,
    previewRole,
    loading,
    error,
    createAcademicSession,
    updateAcademicSession,
    setAcademicSessionStatus,
    createClass,
    updateClass,
    setClassStatus,
    createGroup,
    updateGroup,
    setGroupStatus,
  } = useAdminData()

  const [searchQuery, setSearchQuery] = useState('')
  const [sessionFilter, setSessionFilter] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('')
  const [branchFilter, setBranchFilter] = useState('')
  const [yearFilter, setYearFilter] = useState('')
  const [semesterFilter, setSemesterFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedClassId, setSelectedClassId] = useState('')

  const [sessionModal, setSessionModal] = useState({ open: false, item: null })
  const [classModal, setClassModal] = useState({ open: false, item: null })
  const [groupModal, setGroupModal] = useState({ open: false, item: null })
  const [confirmState, setConfirmState] = useState(null)
  const [confirmBusy, setConfirmBusy] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const [actionError, setActionError] = useState('')

  const isSuperAdmin = previewRole === 'SUPER_ADMIN'
  const departmentCode = data?.identity?.departmentCode || 'CSE'
  const effectiveDeptFilter = isSuperAdmin ? departmentFilter : departments[0]?.id || ''

  const sessionMap = new Map(academicSessions.map((s) => [s.id, s]))
  const deptMap = new Map(departments.map((d) => [d.id, d]))
  const branchMap = new Map(branches.map((b) => [b.id, b]))

  const availableBranches = effectiveDeptFilter
    ? branches.filter((b) => b.departmentId === effectiveDeptFilter)
    : branches

  const maxBranchYears = Math.max(4, ...availableBranches.map((b) => Number(b.durationYears) || 4))
  const yearOptions = Array.from({ length: maxBranchYears }, (_, i) => i + 1)
  const semesterOptions = Array.from({ length: maxBranchYears * 2 }, (_, i) => i + 1)

  const query = searchQuery.trim().toLowerCase()
  const filteredClasses = classes.filter((cls) => {
    if (sessionFilter && cls.sessionId !== sessionFilter) return false
    if (effectiveDeptFilter && cls.departmentId !== effectiveDeptFilter) return false
    if (branchFilter && cls.branchId !== branchFilter) return false
    if (yearFilter && Number(cls.academicYear) !== Number(yearFilter)) return false
    if (semesterFilter && Number(cls.semester) !== Number(semesterFilter)) return false
    if (statusFilter === 'active' && !cls.isActive) return false
    if (statusFilter === 'inactive' && cls.isActive) return false
    if (!query) return true
    return (
      cls.sectionCode.toLowerCase().includes(query) ||
      (cls.displayName || '').toLowerCase().includes(query) ||
      (cls.room || '').toLowerCase().includes(query)
    )
  })

  const activeClass =
    filteredClasses.find((c) => c.id === selectedClassId) ||
    classes.find((c) => c.id === selectedClassId) ||
    filteredClasses[0] ||
    classes[0] ||
    null

  const selectedClassGroups = activeClass ? groups.filter((g) => g.classId === activeClass.id) : []

  const totalClassesCount = classes.length
  const activeClassesCount = classes.filter((c) => c.isActive).length
  const inactiveClassesCount = totalClassesCount - activeClassesCount
  const totalGroupsCount = groups.length

  const overviewCards = [
    { label: 'Total Classes', value: totalClassesCount },
    { label: 'Active Classes', value: activeClassesCount },
    { label: 'Inactive Classes', value: inactiveClassesCount },
    { label: 'Total Groups', value: totalGroupsCount },
  ]

  const sessionColumns = [
    {
      key: 'name',
      header: 'Session',
      render: (row) => (
        <span className="font-semibold text-abes-maroon">
          {row.name} ({row.term})
        </span>
      ),
    },
    {
      key: 'dates',
      header: 'Duration',
      render: (row) => (
        <span className="text-xs text-abes-muted">
          {row.startDate} to {row.endDate}
        </span>
      ),
    },
    {
      key: 'linkedClassesCount',
      header: 'Classes',
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-abes-navy">{row.linkedClassesCount}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusTextBadge isActive={row.isActive} />,
    },
    ...(isSuperAdmin
      ? [
          {
            key: 'actions',
            header: 'Actions',
            align: 'right',
            render: (row) => (
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSessionModal({ open: true, item: row })}
                  className="inline-flex items-center gap-1 rounded-md border border-abes-border bg-abes-bg px-2.5 py-1 text-xs font-semibold text-abes-navy hover:bg-abes-border/50"
                >
                  <Edit3 className="h-3 w-3" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setConfirmState({
                      type: 'session',
                      item: row,
                      nextActive: !row.isActive,
                    })
                  }
                  className="rounded-md border border-abes-border bg-abes-bg px-2.5 py-1 text-xs font-semibold text-abes-maroon hover:bg-abes-border/50"
                >
                  {row.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            ),
          },
        ]
      : []),
  ]

  const classColumns = [
    {
      key: 'sectionCode',
      header: 'Section',
      render: (row) => (
        <div>
          <p className="font-semibold text-abes-maroon">{row.sectionCode}</p>
          <p className="text-xs text-abes-muted">{row.displayName}</p>
        </div>
      ),
    },
    {
      key: 'department',
      header: 'Department',
      render: (row) => (
        <span className="text-xs font-semibold text-abes-navy">
          {deptMap.get(row.departmentId)?.code || '—'}
        </span>
      ),
    },
    {
      key: 'branch',
      header: 'Branch',
      render: (row) => (
        <span className="text-xs text-abes-text">{branchMap.get(row.branchId)?.code || '—'}</span>
      ),
    },
    {
      key: 'session',
      header: 'Session',
      render: (row) => {
        const s = sessionMap.get(row.sessionId)
        return <span className="text-xs text-abes-muted">{s ? `${s.name} (${s.term})` : '—'}</span>
      },
    },
    {
      key: 'year',
      header: 'Year',
      align: 'right',
      render: (row) => (
        <span className="text-xs font-medium text-abes-navy">Y{row.academicYear}</span>
      ),
    },
    {
      key: 'semester',
      header: 'Sem',
      align: 'right',
      render: (row) => <span className="text-xs font-medium text-abes-navy">S{row.semester}</span>,
    },
    {
      key: 'groupCount',
      header: 'Groups',
      align: 'right',
      render: (row) => <span className="font-semibold text-abes-navy">{row.groupCount}</span>,
    },
    {
      key: 'coordinator',
      header: 'Coordinator',
      render: () => <span className="text-xs text-abes-muted">Unassigned</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusTextBadge isActive={row.isActive} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="inline-flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => setClassModal({ open: true, item: row })}
            className="inline-flex items-center gap-1 rounded-md border border-abes-border bg-abes-bg px-2.5 py-1 text-xs font-semibold text-abes-navy hover:bg-abes-border/50"
          >
            <Edit3 className="h-3 w-3" />
            Edit
          </button>
          <button
            type="button"
            onClick={() =>
              setConfirmState({
                type: 'class',
                item: row,
                nextActive: !row.isActive,
              })
            }
            className="rounded-md border border-abes-border bg-abes-bg px-2.5 py-1 text-xs font-semibold text-abes-maroon hover:bg-abes-border/50"
          >
            {row.isActive ? 'Deactivate' : 'Activate'}
          </button>
        </div>
      ),
    },
  ]

  const groupColumns = [
    {
      key: 'name',
      header: 'Group Name',
      render: (row) => <span className="font-semibold text-abes-maroon">{row.name}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusTextBadge isActive={row.isActive} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="inline-flex items-center gap-2">
          <button
            type="button"
            onClick={() => setGroupModal({ open: true, item: row })}
            className="inline-flex items-center gap-1 rounded-md border border-abes-border bg-abes-bg px-2.5 py-1 text-xs font-semibold text-abes-navy hover:bg-abes-border/50"
          >
            <Edit3 className="h-3 w-3" />
            Rename
          </button>
          <button
            type="button"
            onClick={() =>
              setConfirmState({
                type: 'group',
                item: row,
                nextActive: !row.isActive,
              })
            }
            className="rounded-md border border-abes-border bg-abes-bg px-2.5 py-1 text-xs font-semibold text-abes-maroon hover:bg-abes-border/50"
          >
            {row.isActive ? 'Deactivate' : 'Activate'}
          </button>
        </div>
      ),
    },
  ]

  const handleConfirm = async () => {
    if (!confirmState) return
    setConfirmBusy(true)
    setActionError('')
    setStatusMessage('')
    try {
      if (confirmState.type === 'session') {
        await setAcademicSessionStatus(confirmState.item.id, confirmState.nextActive)
        setStatusMessage(
          `Session ${confirmState.item.name} (${confirmState.item.term}) marked ${
            confirmState.nextActive ? 'Active' : 'Inactive'
          }.`
        )
      } else if (confirmState.type === 'class') {
        await setClassStatus(confirmState.item.id, confirmState.nextActive)
        setStatusMessage(
          `Class ${confirmState.item.sectionCode} marked ${
            confirmState.nextActive ? 'Active' : 'Inactive'
          }.`
        )
      } else {
        await setGroupStatus(confirmState.item.id, confirmState.nextActive)
        setStatusMessage(
          `Group ${confirmState.item.name} marked ${
            confirmState.nextActive ? 'Active' : 'Inactive'
          }.`
        )
      }
      setConfirmState(null)
    } catch (err) {
      setActionError(err?.message || 'Unable to update status.')
    } finally {
      setConfirmBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Classes & Sections Management"
        description={
          isSuperAdmin
            ? 'Manage academic sessions, class offerings, sections, and practical groups.'
            : `Manage classes, sections, and groups for ${departmentCode} (academic sessions are view-only).`
        }
        icon={Layers}
        previewRole={previewRole}
        departmentCode={departmentCode}
        actions={
          <button
            type="button"
            onClick={() => setClassModal({ open: true, item: null })}
            className="inline-flex items-center gap-1.5 rounded-md bg-abes-maroon px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            Create Class
          </button>
        }
      />

      {statusMessage && (
        <div className="flex items-center gap-2 rounded-md border border-abes-gold/50 bg-abes-surface px-4 py-2.5 text-xs font-medium text-abes-navy shadow-xs">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-abes-maroon" />
          <span>{statusMessage}</span>
        </div>
      )}

      {(error || actionError) && (
        <div
          role="alert"
          className="rounded-md border border-red-300 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
        >
          {actionError || error}
        </div>
      )}

      <section
        aria-label="Class overview metrics"
        className="grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        {overviewCards.map((card) => (
          <article
            key={card.label}
            className="rounded-2xl border border-abes-border bg-abes-surface p-4 shadow-xs"
          >
            <p className="text-xs font-medium text-abes-muted">{card.label}</p>
            <p className="mt-1.5 text-2xl font-bold text-abes-navy">{card.value}</p>
          </article>
        ))}
      </section>

      <section className="space-y-3 rounded-2xl border border-abes-border bg-abes-surface p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <CalendarRange className="h-5 w-5 text-abes-maroon" />
            <div>
              <h3 className="text-base font-semibold text-abes-navy">Academic Sessions</h3>
              <p className="text-xs text-abes-muted">
                {isSuperAdmin
                  ? 'Create, edit, and activate/deactivate college academic sessions.'
                  : 'Available academic sessions (Super Admin controls session configuration).'}
              </p>
            </div>
          </div>

          {isSuperAdmin && (
            <button
              type="button"
              onClick={() => setSessionModal({ open: true, item: null })}
              className="inline-flex items-center gap-1.5 rounded-md border border-abes-border bg-abes-bg px-3.5 py-2 text-xs font-semibold text-abes-navy hover:bg-abes-border/50"
            >
              <Plus className="h-3.5 w-3.5" />
              Create Session
            </button>
          )}
        </div>

        <AdminDataTable
          columns={sessionColumns}
          rows={academicSessions}
          loading={loading}
          emptyMessage="No academic sessions configured."
          minWidthClass="min-w-[540px]"
        />
      </section>

      <AdminFilterBar
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search by section code or name..."
        filters={[
          {
            id: 'session',
            ariaLabel: 'Filter by academic session',
            value: sessionFilter,
            onChange: setSessionFilter,
            options: [
              { value: '', label: 'All Sessions' },
              ...academicSessions.map((s) => ({
                value: s.id,
                label: `${s.name} (${s.term})`,
              })),
            ],
          },
          ...(isSuperAdmin
            ? [
                {
                  id: 'department',
                  ariaLabel: 'Filter by department',
                  value: departmentFilter,
                  onChange: (val) => {
                    setDepartmentFilter(val)
                    setBranchFilter('')
                  },
                  options: [
                    { value: '', label: 'All Departments' },
                    ...departments.map((d) => ({ value: d.id, label: d.code })),
                  ],
                },
              ]
            : []),
          {
            id: 'branch',
            ariaLabel: 'Filter by branch',
            value: branchFilter,
            onChange: setBranchFilter,
            options: [
              { value: '', label: 'All Branches' },
              ...availableBranches.map((b) => ({ value: b.id, label: b.code })),
            ],
          },
          {
            id: 'year',
            ariaLabel: 'Filter by academic year',
            value: yearFilter,
            onChange: setYearFilter,
            options: [
              { value: '', label: 'All Years' },
              ...yearOptions.map((y) => ({ value: String(y), label: `Year ${y}` })),
            ],
          },
          {
            id: 'semester',
            ariaLabel: 'Filter by semester',
            value: semesterFilter,
            onChange: setSemesterFilter,
            options: [
              { value: '', label: 'All Semesters' },
              ...semesterOptions.map((s) => ({ value: String(s), label: `Sem ${s}` })),
            ],
          },
          {
            id: 'status',
            ariaLabel: 'Filter by status',
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              { value: 'all', label: 'All Statuses' },
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
            ],
          },
        ]}
      />

      <AdminDataTable
        columns={classColumns}
        rows={filteredClasses}
        selectedRowId={activeClass?.id}
        onRowClick={(row) => setSelectedClassId(row.id)}
        loading={loading}
        emptyMessage="No classes match the selected filters."
        minWidthClass="min-w-[880px]"
      />

      {activeClass && (
        <section className="space-y-4 rounded-2xl border border-abes-border bg-abes-surface p-5 shadow-xs sm:p-6">
          <div className="flex flex-col gap-3 border-b border-abes-border pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-abes-bg text-abes-maroon">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold text-abes-navy">
                    {activeClass.sectionCode} — {activeClass.displayName}
                  </h3>
                  <StatusTextBadge isActive={activeClass.isActive} />
                </div>
                <p className="mt-0.5 text-xs text-abes-muted">
                  {sessionMap.get(activeClass.sessionId)?.name} (
                  {sessionMap.get(activeClass.sessionId)?.term}) →{' '}
                  {deptMap.get(activeClass.departmentId)?.code} →{' '}
                  {branchMap.get(activeClass.branchId)?.code} → Year {activeClass.academicYear} →
                  Semester {activeClass.semester}
                  {activeClass.room ? ` • Room: ${activeClass.room}` : ''}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setGroupModal({ open: true, item: null })}
              className="inline-flex items-center gap-1.5 rounded-md border border-abes-border bg-abes-bg px-3.5 py-2 text-xs font-semibold text-abes-navy hover:bg-abes-border/50"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Group
            </button>
          </div>

          <AdminDataTable
            columns={groupColumns}
            rows={selectedClassGroups}
            loading={false}
            emptyMessage={`No practical groups configured for ${activeClass.sectionCode}.`}
            minWidthClass="min-w-[420px]"
          />
        </section>
      )}

      {sessionModal.open && isSuperAdmin && (
        <AcademicSessionModal
          initialSession={sessionModal.item}
          onClose={() => setSessionModal({ open: false, item: null })}
          onSubmit={async (payload) => {
            setActionError('')
            if (sessionModal.item) {
              await updateAcademicSession(sessionModal.item.id, payload)
              setStatusMessage(`Updated session ${payload.name} (${payload.term}).`)
            } else {
              await createAcademicSession(payload)
              setStatusMessage(`Created session ${payload.name} (${payload.term}).`)
            }
          }}
        />
      )}

      {classModal.open && (
        <ClassFormModal
          initialClass={classModal.item}
          academicSessions={academicSessions}
          departments={departments}
          branches={branches}
          isDeptAdmin={!isSuperAdmin}
          hasLinkedGroups={
            classModal.item ? groups.some((g) => g.classId === classModal.item.id) : false
          }
          onClose={() => setClassModal({ open: false, item: null })}
          onSubmit={async (payload) => {
            setActionError('')
            if (classModal.item) {
              await updateClass(classModal.item.id, payload)
              setStatusMessage(`Updated class ${payload.sectionCode}.`)
            } else {
              const created = await createClass(payload)
              setSelectedClassId(created.id)
              setStatusMessage(`Created class ${created.sectionCode}.`)
            }
          }}
        />
      )}

      {groupModal.open && activeClass && (
        <GroupFormModal
          initialGroup={groupModal.item}
          sectionCode={activeClass.sectionCode}
          onClose={() => setGroupModal({ open: false, item: null })}
          onSubmit={async (payload) => {
            setActionError('')
            if (groupModal.item) {
              await updateGroup(groupModal.item.id, payload)
              setStatusMessage(`Updated group ${payload.name}.`)
            } else {
              await createGroup({ ...payload, classId: activeClass.id })
              setStatusMessage(`Added group ${payload.name} to ${activeClass.sectionCode}.`)
            }
          }}
        />
      )}

      {confirmState && (
        <ConfirmActionModal
          title={`${confirmState.nextActive ? 'Activate' : 'Deactivate'} ${
            confirmState.type === 'session'
              ? `Session (${confirmState.item.name} ${confirmState.item.term})`
              : confirmState.type === 'class'
                ? `Class (${confirmState.item.sectionCode})`
                : `Group (${confirmState.item.name})`
          }`}
          message={`Are you sure you want to ${
            confirmState.nextActive ? 'activate' : 'deactivate'
          } this ${confirmState.type}?`}
          detail={
            confirmState.type === 'session' &&
            !confirmState.nextActive &&
            confirmState.item.linkedClassesCount > 0
              ? `Warning: ${confirmState.item.linkedClassesCount} class(es) are linked to this session. Deactivating prevents new classes from being added while preserving all historical records.`
              : confirmState.type === 'group' && !confirmState.nextActive
                ? 'Warning: Deactivating a group affects future student and faculty allocations while preserving existing records.'
                : 'Deactivation is non-destructive and preserves all linked historical records.'
          }
          confirmLabel={confirmState.nextActive ? 'Activate' : 'Deactivate'}
          confirmVariant={confirmState.nextActive ? 'navy' : 'maroon'}
          busy={confirmBusy}
          onCancel={() => setConfirmState(null)}
          onConfirm={handleConfirm}
        />
      )}
    </div>
  )
}
