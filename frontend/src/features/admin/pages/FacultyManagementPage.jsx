import { useState } from 'react'
import { Briefcase, CheckCircle2, Edit3, Plus, UserCheck } from 'lucide-react'
import { useAdminData } from '../../../hooks/useAdminData'
import AdminDataTable from '../components/AdminDataTable'
import AdminFilterBar from '../components/AdminFilterBar'
import AdminPageHeader from '../components/AdminPageHeader'
import ConfirmActionModal from '../components/ConfirmActionModal'
import FacultyFormModal from '../components/FacultyFormModal'
import StatusTextBadge from '../components/StatusTextBadge'

export default function FacultyManagementPage() {
  const {
    data,
    departments,
    classes,
    subjects,
    academicSessions,
    faculty,
    facultyAllocations,
    previewRole,
    loading,
    error,
    createFaculty,
    updateFaculty,
    setFacultyStatus,
  } = useAdminData()

  const [searchQuery, setSearchQuery] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('')
  const [designationFilter, setDesignationFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedFacultyId, setSelectedFacultyId] = useState('')

  const [facultyModal, setFacultyModal] = useState({ open: false, item: null })
  const [confirmState, setConfirmState] = useState(null)
  const [confirmBusy, setConfirmBusy] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const [actionError, setActionError] = useState('')

  const isSuperAdmin = previewRole === 'SUPER_ADMIN'
  const departmentCode = data?.identity?.departmentCode || 'CSE'
  const effectiveDeptFilter = isSuperAdmin ? departmentFilter : departments[0]?.id || ''

  const deptMap = new Map(departments.map((d) => [d.id, d]))
  const classMap = new Map(classes.map((c) => [c.id, c]))
  const subjectMap = new Map(subjects.map((s) => [s.id, s]))
  const sessionMap = new Map(academicSessions.map((s) => [s.id, s]))

  const uniqueDesignations = [...new Set(faculty.map((f) => f.designation).filter(Boolean))]

  const query = searchQuery.trim().toLowerCase()
  const filteredFaculty = faculty.filter((fac) => {
    if (effectiveDeptFilter && fac.departmentId !== effectiveDeptFilter) return false
    if (designationFilter && fac.designation !== designationFilter) return false
    if (statusFilter === 'active' && !fac.isActive) return false
    if (statusFilter === 'inactive' && fac.isActive) return false
    if (!query) return true
    return (
      fac.employeeCode.toLowerCase().includes(query) ||
      fac.fullName.toLowerCase().includes(query) ||
      fac.email.toLowerCase().includes(query)
    )
  })

  const activeFacultyMember =
    filteredFaculty.find((f) => f.id === selectedFacultyId) ||
    faculty.find((f) => f.id === selectedFacultyId) ||
    filteredFaculty[0] ||
    faculty[0] ||
    null

  const memberAllocations = activeFacultyMember
    ? facultyAllocations.filter((a) => a.facultyId === activeFacultyMember.id)
    : []

  const totalFaculty = faculty.length
  const activeFacultyCount = faculty.filter((f) => f.isActive).length
  const inactiveFacultyCount = totalFaculty - activeFacultyCount
  const totalActiveAllocations = facultyAllocations.filter((a) => a.isActive).length

  const overviewCards = [
    { label: 'Total Faculty', value: totalFaculty },
    { label: 'Active Faculty', value: activeFacultyCount },
    { label: 'Inactive Faculty', value: inactiveFacultyCount },
    { label: 'Active Allocations', value: totalActiveAllocations },
  ]

  const facultyColumns = [
    {
      key: 'employeeCode',
      header: 'Employee Code',
      render: (row) => <span className="font-semibold text-abes-maroon">{row.employeeCode}</span>,
    },
    {
      key: 'fullName',
      header: 'Faculty Member',
      render: (row) => (
        <div>
          <p className="font-medium text-abes-navy">{row.fullName}</p>
          <p className="text-xs text-abes-muted">{row.email}</p>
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
      key: 'designation',
      header: 'Designation',
      render: (row) => <span className="text-xs text-abes-text">{row.designation}</span>,
    },
    {
      key: 'employmentType',
      header: 'Type',
      render: (row) => <span className="text-xs text-abes-muted">{row.employmentType}</span>,
    },
    {
      key: 'workload',
      header: 'Workload',
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-abes-navy">{row.activeAllocationCount ?? 0} alloc</span>
      ),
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
            onClick={() => setFacultyModal({ open: true, item: row })}
            className="inline-flex items-center gap-1 rounded-md border border-abes-border bg-abes-bg px-2.5 py-1 text-xs font-semibold text-abes-navy hover:bg-abes-border/50"
          >
            <Edit3 className="h-3 w-3" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => setConfirmState({ item: row, nextActive: !row.isActive })}
            className="rounded-md border border-abes-border bg-abes-bg px-2.5 py-1 text-xs font-semibold text-abes-maroon hover:bg-abes-border/50"
          >
            {row.isActive ? 'Deactivate' : 'Activate'}
          </button>
        </div>
      ),
    },
  ]

  const handleConfirmStatus = async () => {
    if (!confirmState) return
    setConfirmBusy(true)
    setActionError('')
    setStatusMessage('')
    try {
      await setFacultyStatus(confirmState.item.id, confirmState.nextActive)
      setStatusMessage(
        `Faculty ${confirmState.item.employeeCode} marked ${
          confirmState.nextActive ? 'Active' : 'Inactive'
        }.`
      )
      setConfirmState(null)
    } catch (err) {
      setActionError(err?.message || 'Unable to update faculty status.')
    } finally {
      setConfirmBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Faculty Management"
        description={
          isSuperAdmin
            ? 'Register faculty, manage department assignments, and monitor allocation workload.'
            : `Manage faculty profiles and workload within ${departmentCode}.`
        }
        icon={UserCheck}
        previewRole={previewRole}
        departmentCode={departmentCode}
        actions={
          <button
            type="button"
            onClick={() => setFacultyModal({ open: true, item: null })}
            className="inline-flex items-center gap-1.5 rounded-md bg-abes-maroon px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            Register Faculty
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
        aria-label="Faculty overview metrics"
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

      <AdminFilterBar
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search by code, name, or email..."
        filters={[
          ...(isSuperAdmin
            ? [
                {
                  id: 'department',
                  ariaLabel: 'Filter by department',
                  value: departmentFilter,
                  onChange: setDepartmentFilter,
                  options: [
                    { value: '', label: 'All Departments' },
                    ...departments.map((d) => ({ value: d.id, label: d.code })),
                  ],
                },
              ]
            : []),
          {
            id: 'designation',
            ariaLabel: 'Filter by designation',
            value: designationFilter,
            onChange: setDesignationFilter,
            options: [
              { value: '', label: 'All Designations' },
              ...uniqueDesignations.map((d) => ({ value: d, label: d })),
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
        columns={facultyColumns}
        rows={filteredFaculty}
        selectedRowId={activeFacultyMember?.id}
        onRowClick={(row) => setSelectedFacultyId(row.id)}
        loading={loading}
        emptyMessage="No faculty members match the selected filters."
        minWidthClass="min-w-[820px]"
      />

      {activeFacultyMember && (
        <section className="space-y-4 rounded-2xl border border-abes-border bg-abes-surface p-5 shadow-xs sm:p-6">
          <div className="flex flex-col gap-3 border-b border-abes-border pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-abes-bg text-abes-maroon">
                <Briefcase className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold text-abes-navy">
                    {activeFacultyMember.fullName} ({activeFacultyMember.employeeCode})
                  </h3>
                  <StatusTextBadge isActive={activeFacultyMember.isActive} />
                </div>
                <p className="mt-0.5 text-xs text-abes-muted">
                  {activeFacultyMember.designation} •{' '}
                  {deptMap.get(activeFacultyMember.departmentId)?.code} •{' '}
                  {activeFacultyMember.qualification || 'Qualification N/A'} • Joined{' '}
                  {activeFacultyMember.joiningDate}
                  {activeFacultyMember.officeRoom
                    ? ` • Cabin ${activeFacultyMember.officeRoom}`
                    : ''}
                </p>
              </div>
            </div>

            <span className="text-xs font-semibold text-abes-navy">
              Active Workload:{' '}
              <span className="text-abes-maroon">
                {memberAllocations.filter((a) => a.isActive).length} allocation(s)
              </span>
            </span>
          </div>

          <div>
            <h4 className="text-xs font-semibold tracking-wider text-abes-navy uppercase">
              Assigned Subjects &amp; Classes (Derived from Faculty Allocations)
            </h4>
            {memberAllocations.length === 0 ? (
              <p className="mt-2 text-xs text-abes-muted">
                No teaching allocations assigned yet. Manage allocations in Faculty Allocation.
              </p>
            ) : (
              <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {memberAllocations.map((alloc) => {
                  const subj = subjectMap.get(alloc.subjectId)
                  const cls = classMap.get(alloc.classId)
                  const sess = sessionMap.get(alloc.sessionId)
                  return (
                    <div
                      key={alloc.id}
                      className="rounded-xl border border-abes-border bg-abes-bg/60 px-3.5 py-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-abes-maroon">
                          {subj ? `${subj.code} — ${subj.name}` : alloc.subjectId}
                        </span>
                        <StatusTextBadge isActive={alloc.isActive} />
                      </div>
                      <p className="mt-1 text-abes-muted">
                        {cls ? cls.sectionCode : alloc.classId} • Group: {alloc.groupName || 'All'}{' '}
                        • {sess ? `${sess.name} (${sess.term})` : ''}
                      </p>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {facultyModal.open && (
        <FacultyFormModal
          initialFaculty={facultyModal.item}
          departments={departments}
          isDeptAdmin={!isSuperAdmin}
          onClose={() => setFacultyModal({ open: false, item: null })}
          onSubmit={async (payload) => {
            setActionError('')
            if (facultyModal.item) {
              await updateFaculty(facultyModal.item.id, payload)
              setStatusMessage(`Updated faculty ${payload.employeeCode}.`)
            } else {
              const created = await createFaculty(payload)
              setSelectedFacultyId(created.id)
              setStatusMessage(`Registered faculty ${created.employeeCode}.`)
            }
          }}
        />
      )}

      {confirmState && (
        <ConfirmActionModal
          title={`${confirmState.nextActive ? 'Activate' : 'Deactivate'} Faculty (${confirmState.item.employeeCode})`}
          message={`Are you sure you want to ${
            confirmState.nextActive ? 'activate' : 'deactivate'
          } "${confirmState.item.fullName}"?`}
          detail="Deactivation preserves all historical teaching allocations and academic records."
          confirmLabel={confirmState.nextActive ? 'Activate' : 'Deactivate'}
          confirmVariant={confirmState.nextActive ? 'navy' : 'maroon'}
          busy={confirmBusy}
          onCancel={() => setConfirmState(null)}
          onConfirm={handleConfirmStatus}
        />
      )}
    </div>
  )
}
