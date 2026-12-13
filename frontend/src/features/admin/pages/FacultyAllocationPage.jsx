import { useMemo, useState } from 'react'
import { Briefcase, CheckCircle2, Edit3, Plus, Power, Users, XCircle } from 'lucide-react'
import { useAdminData } from '../../../hooks/useAdminData'
import AdminDataTable from '../components/AdminDataTable'
import AdminFilterBar from '../components/AdminFilterBar'
import AdminPageHeader from '../components/AdminPageHeader'
import AllocationFormModal from '../components/AllocationFormModal'
import ConfirmActionModal from '../components/ConfirmActionModal'
import StatusTextBadge from '../components/StatusTextBadge'

export default function FacultyAllocationPage() {
  const {
    data,
    departments,
    branches,
    academicSessions,
    classes,
    groups,
    subjects,
    faculty,
    facultyAllocations,
    previewRole,
    loading,
    error,
    createFacultyAllocation,
    updateFacultyAllocation,
    setFacultyAllocationStatus,
  } = useAdminData()

  const isDepartmentAdmin = previewRole === 'DEPARTMENT_ADMIN'
  const departmentCode = data?.identity?.departmentCode || (isDepartmentAdmin ? 'CSE' : 'ALL')
  const scopedDepartmentId = useMemo(() => {
    if (!isDepartmentAdmin) return ''
    return departments.find((d) => d.code === departmentCode)?.id || departments[0]?.id || ''
  }, [isDepartmentAdmin, departments, departmentCode])

  const [search, setSearch] = useState('')
  const [sessionFilter, setSessionFilter] = useState('ALL')
  const [departmentFilter, setDepartmentFilter] = useState('ALL')
  const [branchFilter, setBranchFilter] = useState('ALL')
  const [classFilter, setClassFilter] = useState('ALL')
  const [semesterFilter, setSemesterFilter] = useState('ALL')
  const [groupFilter, setGroupFilter] = useState('ALL')
  const [facultyFilter, setFacultyFilter] = useState('ALL')
  const [subjectFilter, setSubjectFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')

  const [selectedAllocationId, setSelectedAllocationId] = useState('')
  const [modalMode, setModalMode] = useState(null)
  const [editingAllocation, setEditingAllocation] = useState(null)
  const [confirmTarget, setConfirmTarget] = useState(null)
  const [actionBusy, setActionBusy] = useState(false)
  const [actionError, setActionError] = useState('')

  const departmentMap = useMemo(() => new Map(departments.map((d) => [d.id, d])), [departments])
  const branchMap = useMemo(() => new Map(branches.map((b) => [b.id, b])), [branches])
  const sessionMap = useMemo(
    () => new Map(academicSessions.map((s) => [s.id, s])),
    [academicSessions]
  )
  const classMap = useMemo(() => new Map(classes.map((c) => [c.id, c])), [classes])
  const groupMap = useMemo(() => new Map(groups.map((g) => [g.id, g])), [groups])
  const subjectMap = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects])
  const facultyMap = useMemo(() => new Map(faculty.map((f) => [f.id, f])), [faculty])

  const effectiveDeptFilter = isDepartmentAdmin ? scopedDepartmentId : departmentFilter

  const branchOptions = useMemo(() => {
    const list =
      effectiveDeptFilter === 'ALL'
        ? branches
        : branches.filter((b) => b.departmentId === effectiveDeptFilter)
    return [
      { value: 'ALL', label: 'All Branches' },
      ...list.map((b) => ({ value: b.id, label: `${b.code} — ${b.name}` })),
    ]
  }, [branches, effectiveDeptFilter])

  const classOptions = useMemo(() => {
    const list = classes.filter((c) => {
      if (sessionFilter !== 'ALL' && c.sessionId !== sessionFilter) return false
      if (effectiveDeptFilter !== 'ALL' && c.departmentId !== effectiveDeptFilter) return false
      if (branchFilter !== 'ALL' && c.branchId !== branchFilter) return false
      return true
    })
    return [
      { value: 'ALL', label: 'All Classes' },
      ...list.map((c) => ({
        value: c.id,
        label: `${c.displayName || c.sectionCode} (Sem ${c.semester})`,
      })),
    ]
  }, [classes, sessionFilter, effectiveDeptFilter, branchFilter])

  const semesterOptions = useMemo(() => {
    const sems = new Set()
    classes.forEach((c) => {
      if (effectiveDeptFilter !== 'ALL' && c.departmentId !== effectiveDeptFilter) return
      if (branchFilter !== 'ALL' && c.branchId !== branchFilter) return
      if (c.semester) sems.add(Number(c.semester))
    })
    return [
      { value: 'ALL', label: 'All Semesters' },
      ...Array.from(sems)
        .sort((a, b) => a - b)
        .map((sem) => ({ value: String(sem), label: `Semester ${sem}` })),
    ]
  }, [classes, effectiveDeptFilter, branchFilter])

  const groupOptions = useMemo(() => {
    const list =
      classFilter === 'ALL'
        ? groups.filter((g) => {
            const cls = classMap.get(g.classId)
            return effectiveDeptFilter === 'ALL' || cls?.departmentId === effectiveDeptFilter
          })
        : groups.filter((g) => g.classId === classFilter)

    return [
      { value: 'ALL', label: 'All Groups' },
      { value: 'NONE', label: 'Whole Class (All)' },
      ...list.map((g) => ({ value: g.id, label: g.name })),
    ]
  }, [groups, classFilter, classMap, effectiveDeptFilter])

  const facultyOptions = useMemo(() => {
    const list =
      effectiveDeptFilter === 'ALL'
        ? faculty
        : faculty.filter((f) => f.departmentId === effectiveDeptFilter)
    return [
      { value: 'ALL', label: 'All Faculty' },
      ...list.map((f) => ({ value: f.id, label: `${f.fullName} (${f.employeeCode})` })),
    ]
  }, [faculty, effectiveDeptFilter])

  const subjectOptions = useMemo(() => {
    const list =
      effectiveDeptFilter === 'ALL'
        ? subjects
        : subjects.filter((s) => s.departmentId === effectiveDeptFilter)
    return [
      { value: 'ALL', label: 'All Subjects' },
      ...list.map((s) => ({ value: s.id, label: `${s.code} — ${s.name}` })),
    ]
  }, [subjects, effectiveDeptFilter])

  const filteredAllocations = useMemo(() => {
    const q = search.trim().toLowerCase()
    return facultyAllocations.filter((alloc) => {
      if (sessionFilter !== 'ALL' && alloc.sessionId !== sessionFilter) return false
      if (effectiveDeptFilter !== 'ALL' && alloc.departmentId !== effectiveDeptFilter) return false
      if (branchFilter !== 'ALL' && alloc.branchId !== branchFilter) return false
      if (classFilter !== 'ALL' && alloc.classId !== classFilter) return false
      if (semesterFilter !== 'ALL' && String(alloc.semester) !== semesterFilter) return false
      if (groupFilter === 'NONE' && alloc.groupId !== null) return false
      if (groupFilter !== 'ALL' && groupFilter !== 'NONE' && alloc.groupId !== groupFilter) {
        return false
      }
      if (facultyFilter !== 'ALL' && alloc.facultyId !== facultyFilter) return false
      if (subjectFilter !== 'ALL' && alloc.subjectId !== subjectFilter) return false
      if (statusFilter === 'ACTIVE' && !alloc.isActive) return false
      if (statusFilter === 'INACTIVE' && alloc.isActive) return false

      if (q) {
        const sub = subjectMap.get(alloc.subjectId)
        const fac = facultyMap.get(alloc.facultyId)
        const cls = classMap.get(alloc.classId)
        const grp = alloc.groupId ? groupMap.get(alloc.groupId) : null
        const haystack = [
          sub?.code,
          sub?.name,
          fac?.fullName,
          fac?.employeeCode,
          cls?.displayName,
          cls?.sectionCode,
          grp?.name || 'All',
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })
  }, [
    facultyAllocations,
    sessionFilter,
    effectiveDeptFilter,
    branchFilter,
    classFilter,
    semesterFilter,
    groupFilter,
    facultyFilter,
    subjectFilter,
    statusFilter,
    search,
    subjectMap,
    facultyMap,
    classMap,
    groupMap,
  ])

  const metrics = useMemo(() => {
    const total = facultyAllocations.length
    const active = facultyAllocations.filter((a) => a.isActive).length
    const inactive = total - active
    const allocatedFacultyIds = new Set(
      facultyAllocations.filter((a) => a.isActive).map((a) => a.facultyId)
    )
    return {
      total,
      active,
      inactive,
      allocatedFacultyCount: allocatedFacultyIds.size,
    }
  }, [facultyAllocations])

  const selectedAllocation = useMemo(
    () =>
      filteredAllocations.find((a) => a.id === selectedAllocationId) ||
      filteredAllocations[0] ||
      null,
    [filteredAllocations, selectedAllocationId]
  )

  const selectedFacultyWorkload = useMemo(() => {
    if (!selectedAllocation) return []
    return facultyAllocations.filter(
      (a) => a.facultyId === selectedAllocation.facultyId && a.isActive
    )
  }, [facultyAllocations, selectedAllocation])

  const selectedClassAllocations = useMemo(() => {
    if (!selectedAllocation) return []
    return facultyAllocations.filter((a) => a.classId === selectedAllocation.classId && a.isActive)
  }, [facultyAllocations, selectedAllocation])

  const handleConfirmStatusChange = async () => {
    if (!confirmTarget) return
    setActionBusy(true)
    setActionError('')
    try {
      await setFacultyAllocationStatus(confirmTarget.id, !confirmTarget.isActive)
      setConfirmTarget(null)
    } catch (err) {
      setActionError(err?.message || 'Unable to update allocation status.')
    } finally {
      setActionBusy(false)
    }
  }

  const columns = [
    {
      key: 'subject',
      header: 'Subject',
      render: (row) => {
        const sub = subjectMap.get(row.subjectId)
        return (
          <div>
            <p className="font-semibold text-abes-navy">{sub?.code || row.subjectId}</p>
            <p className="text-xs text-abes-muted">{sub?.name || 'Unknown Subject'}</p>
          </div>
        )
      },
    },
    {
      key: 'classGroup',
      header: 'Class & Group',
      render: (row) => {
        const cls = classMap.get(row.classId)
        const grp = row.groupId ? groupMap.get(row.groupId) : null
        const dept = departmentMap.get(row.departmentId)
        return (
          <div>
            <p className="font-medium text-abes-navy">
              {cls?.displayName || cls?.sectionCode || row.classId}
            </p>
            <p className="text-xs text-abes-muted">
              {dept?.code || ''} • {grp ? `Group ${grp.name}` : 'All (Entire Class)'}
            </p>
          </div>
        )
      },
    },
    {
      key: 'faculty',
      header: 'Assigned Faculty',
      render: (row) => {
        const fac = facultyMap.get(row.facultyId)
        return (
          <div>
            <p className="font-medium text-abes-navy">{fac?.fullName || row.facultyId}</p>
            <p className="text-xs text-abes-muted">
              {fac?.employeeCode || ''} {fac?.designation ? `• ${fac.designation}` : ''}
            </p>
          </div>
        )
      },
    },
    {
      key: 'sessionSem',
      header: 'Session / Sem',
      render: (row) => {
        const sess = sessionMap.get(row.sessionId)
        return (
          <div>
            <p className="text-xs font-medium text-abes-navy">
              {sess ? `${sess.name} (${sess.term})` : row.sessionId}
            </p>
            <p className="text-xs text-abes-muted">Semester {row.semester}</p>
          </div>
        )
      },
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
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setEditingAllocation(row)
              setModalMode('edit')
            }}
            className="inline-flex items-center gap-1 rounded-md border border-abes-border bg-abes-bg px-2.5 py-1 text-xs font-medium text-abes-navy hover:border-abes-maroon"
          >
            <Edit3 className="h-3.5 w-3.5" />
            Edit
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setActionError('')
              setConfirmTarget(row)
            }}
            className="inline-flex items-center gap-1 rounded-md border border-abes-border bg-abes-bg px-2.5 py-1 text-xs font-medium text-abes-navy hover:border-abes-maroon"
          >
            <Power className="h-3.5 w-3.5" />
            {row.isActive ? 'Deactivate' : 'Activate'}
          </button>
        </div>
      ),
    },
  ]

  const filterList = [
    {
      id: 'session',
      ariaLabel: 'Filter by academic session',
      value: sessionFilter,
      onChange: (val) => {
        setSessionFilter(val)
        setClassFilter('ALL')
      },
      options: [
        { value: 'ALL', label: 'All Sessions' },
        ...academicSessions.map((s) => ({ value: s.id, label: `${s.name} (${s.term})` })),
      ],
    },
    ...(!isDepartmentAdmin
      ? [
          {
            id: 'department',
            ariaLabel: 'Filter by department',
            value: departmentFilter,
            onChange: (val) => {
              setDepartmentFilter(val)
              setBranchFilter('ALL')
              setClassFilter('ALL')
              setGroupFilter('ALL')
              setFacultyFilter('ALL')
              setSubjectFilter('ALL')
            },
            options: [
              { value: 'ALL', label: 'All Departments' },
              ...departments.map((d) => ({ value: d.id, label: `${d.code} — ${d.name}` })),
            ],
          },
        ]
      : []),
    {
      id: 'branch',
      ariaLabel: 'Filter by branch',
      value: branchFilter,
      onChange: (val) => {
        setBranchFilter(val)
        setClassFilter('ALL')
      },
      options: branchOptions,
    },
    {
      id: 'class',
      ariaLabel: 'Filter by class',
      value: classFilter,
      onChange: (val) => {
        setClassFilter(val)
        setGroupFilter('ALL')
      },
      options: classOptions,
    },
    {
      id: 'semester',
      ariaLabel: 'Filter by semester',
      value: semesterFilter,
      onChange: setSemesterFilter,
      options: semesterOptions,
    },
    {
      id: 'group',
      ariaLabel: 'Filter by group',
      value: groupFilter,
      onChange: setGroupFilter,
      options: groupOptions,
    },
    {
      id: 'faculty',
      ariaLabel: 'Filter by faculty',
      value: facultyFilter,
      onChange: setFacultyFilter,
      options: facultyOptions,
    },
    {
      id: 'subject',
      ariaLabel: 'Filter by subject',
      value: subjectFilter,
      onChange: setSubjectFilter,
      options: subjectOptions,
    },
    {
      id: 'status',
      ariaLabel: 'Filter by status',
      value: statusFilter,
      onChange: setStatusFilter,
      options: [
        { value: 'ALL', label: 'All Statuses' },
        { value: 'ACTIVE', label: 'Active' },
        { value: 'INACTIVE', label: 'Inactive' },
      ],
    },
  ]

  const summaryCards = [
    { label: 'Total Allocations', value: metrics.total, icon: Briefcase },
    { label: 'Active Allocations', value: metrics.active, icon: CheckCircle2 },
    { label: 'Inactive Allocations', value: metrics.inactive, icon: XCircle },
    { label: 'Allocated Faculty', value: metrics.allocatedFacultyCount, icon: Users },
  ]

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Faculty Allocation"
        description="Assign department faculty to offered class subjects and practical groups with conflict validation."
        icon={Briefcase}
        previewRole={previewRole}
        departmentCode={departmentCode}
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingAllocation(null)
              setModalMode('create')
            }}
            className="inline-flex items-center gap-1.5 rounded-md bg-abes-maroon px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-abes-maroon/90"
          >
            <Plus className="h-4 w-4" />
            New Allocation
          </button>
        }
      />

      {error && (
        <div className="rounded-2xl border border-red-300 bg-red-50 px-5 py-3 text-sm text-red-700 dark:border-red-800/60 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      {actionError && (
        <div className="rounded-2xl border border-red-300 bg-red-50 px-5 py-3 text-sm text-red-700 dark:border-red-800/60 dark:bg-red-950/40 dark:text-red-300">
          {actionError}
        </div>
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((card) => {
          const CardIcon = card.icon
          return (
            <article
              key={card.label}
              className="rounded-2xl border border-abes-border bg-abes-surface p-5 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-abes-muted">{card.label}</span>
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-abes-bg text-abes-maroon">
                  <CardIcon className="h-4 w-4" />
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
        searchPlaceholder="Search subject, faculty, or class..."
        filters={filterList}
      />

      <AdminDataTable
        columns={columns}
        rows={filteredAllocations}
        selectedRowId={selectedAllocation?.id}
        onRowClick={(row) => setSelectedAllocationId(row.id)}
        loading={loading}
        emptyMessage="No faculty allocations match the active filters."
        minWidthClass="min-w-[820px]"
      />

      {selectedAllocation && (
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <article className="rounded-2xl border border-abes-border bg-abes-surface p-6 shadow-xs">
            <h3 className="text-base font-semibold text-abes-navy">Selected Allocation</h3>
            <p className="mt-0.5 text-xs text-abes-muted">Normalized mapping & active status</p>
            <dl className="mt-4 space-y-2.5 text-xs">
              <div className="flex justify-between gap-3">
                <dt className="text-abes-muted">Subject</dt>
                <dd className="text-right font-medium text-abes-navy">
                  {subjectMap.get(selectedAllocation.subjectId)?.code} —{' '}
                  {subjectMap.get(selectedAllocation.subjectId)?.name}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-abes-muted">Faculty</dt>
                <dd className="text-right font-medium text-abes-navy">
                  {facultyMap.get(selectedAllocation.facultyId)?.fullName}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-abes-muted">Department / Branch</dt>
                <dd className="text-right font-medium text-abes-navy">
                  {departmentMap.get(selectedAllocation.departmentId)?.code} /{' '}
                  {branchMap.get(selectedAllocation.branchId)?.code}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-abes-muted">Class / Group</dt>
                <dd className="text-right font-medium text-abes-navy">
                  {classMap.get(selectedAllocation.classId)?.displayName ||
                    classMap.get(selectedAllocation.classId)?.sectionCode}{' '}
                  •{' '}
                  {selectedAllocation.groupId
                    ? `Group ${groupMap.get(selectedAllocation.groupId)?.name}`
                    : 'All'}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-abes-muted">Session / Semester</dt>
                <dd className="text-right font-medium text-abes-navy">
                  {sessionMap.get(selectedAllocation.sessionId)?.name} • Sem{' '}
                  {selectedAllocation.semester}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-abes-muted">Status</dt>
                <dd>
                  <StatusTextBadge isActive={selectedAllocation.isActive} />
                </dd>
              </div>
            </dl>
          </article>

          <article className="rounded-2xl border border-abes-border bg-abes-surface p-6 shadow-xs">
            <h3 className="text-base font-semibold text-abes-navy">
              Faculty Workload ({facultyMap.get(selectedAllocation.facultyId)?.fullName})
            </h3>
            <p className="mt-0.5 text-xs text-abes-muted">
              {selectedFacultyWorkload.length} active allocation
              {selectedFacultyWorkload.length === 1 ? '' : 's'}
            </p>
            <div className="mt-4 space-y-2">
              {selectedFacultyWorkload.map((item) => {
                const sub = subjectMap.get(item.subjectId)
                const cls = classMap.get(item.classId)
                const grp = item.groupId ? groupMap.get(item.groupId) : null
                return (
                  <div key={item.id} className="rounded-xl bg-abes-bg/70 px-3.5 py-2.5 text-xs">
                    <p className="font-semibold text-abes-navy">
                      {sub?.code} — {sub?.name}
                    </p>
                    <p className="mt-0.5 text-abes-muted">
                      {cls?.displayName || cls?.sectionCode} • {grp ? `Group ${grp.name}` : 'All'} •
                      Sem {item.semester}
                    </p>
                  </div>
                )
              })}
            </div>
          </article>

          <article className="rounded-2xl border border-abes-border bg-abes-surface p-6 shadow-xs">
            <h3 className="text-base font-semibold text-abes-navy">
              Class Allocations (
              {classMap.get(selectedAllocation.classId)?.displayName ||
                classMap.get(selectedAllocation.classId)?.sectionCode}
              )
            </h3>
            <p className="mt-0.5 text-xs text-abes-muted">
              {selectedClassAllocations.length} active subject allocation
              {selectedClassAllocations.length === 1 ? '' : 's'}
            </p>
            <div className="mt-4 space-y-2">
              {selectedClassAllocations.map((item) => {
                const sub = subjectMap.get(item.subjectId)
                const fac = facultyMap.get(item.facultyId)
                const grp = item.groupId ? groupMap.get(item.groupId) : null
                return (
                  <div key={item.id} className="rounded-xl bg-abes-bg/70 px-3.5 py-2.5 text-xs">
                    <p className="font-semibold text-abes-navy">
                      {sub?.code} ({grp ? `Group ${grp.name}` : 'All'})
                    </p>
                    <p className="mt-0.5 text-abes-muted">{fac?.fullName}</p>
                  </div>
                )
              })}
            </div>
          </article>
        </section>
      )}

      {modalMode && (
        <AllocationFormModal
          mode={modalMode}
          initialAllocation={editingAllocation}
          departments={departments}
          branches={branches}
          academicSessions={academicSessions}
          classes={classes}
          groups={groups}
          subjects={subjects}
          faculty={faculty}
          isDepartmentAdmin={isDepartmentAdmin}
          scopedDepartmentId={scopedDepartmentId}
          onClose={() => {
            setModalMode(null)
            setEditingAllocation(null)
          }}
          onSubmit={async (payload) => {
            if (modalMode === 'edit' && editingAllocation) {
              await updateFacultyAllocation(editingAllocation.id, payload)
            } else {
              await createFacultyAllocation(payload)
            }
          }}
        />
      )}

      {confirmTarget && (
        <ConfirmActionModal
          title={
            confirmTarget.isActive ? 'Deactivate Faculty Allocation' : 'Activate Faculty Allocation'
          }
          message={
            confirmTarget.isActive
              ? 'Deactivating this allocation preserves historical records while marking the assignment inactive.'
              : 'Reactivating this allocation will re-check subject, class, and group conflict rules.'
          }
          detail={`${subjectMap.get(confirmTarget.subjectId)?.code || ''} → ${
            facultyMap.get(confirmTarget.facultyId)?.fullName || ''
          }`}
          confirmLabel={confirmTarget.isActive ? 'Deactivate' : 'Activate'}
          busy={actionBusy}
          onCancel={() => setConfirmTarget(null)}
          onConfirm={handleConfirmStatusChange}
        />
      )}
    </div>
  )
}
