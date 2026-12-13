import { useState } from 'react'
import { BookOpen, CheckCircle2, Edit3, Layers, Plus } from 'lucide-react'
import { useAdminData } from '../../../hooks/useAdminData'
import AdminDataTable from '../components/AdminDataTable'
import AdminFilterBar from '../components/AdminFilterBar'
import AdminPageHeader from '../components/AdminPageHeader'
import ConfirmActionModal from '../components/ConfirmActionModal'
import StatusTextBadge from '../components/StatusTextBadge'
import SubjectFormModal from '../components/SubjectFormModal'

const SUBJECT_TYPES = ['THEORY', 'LAB', 'ELECTIVE', 'WORKSHOP']

export default function SubjectManagementPage() {
  const {
    data,
    departments,
    branches,
    classes,
    subjects,
    previewRole,
    loading,
    error,
    createSubject,
    updateSubject,
    setSubjectStatus,
  } = useAdminData()

  const [searchQuery, setSearchQuery] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('')
  const [branchFilter, setBranchFilter] = useState('')
  const [semesterFilter, setSemesterFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedSubjectId, setSelectedSubjectId] = useState('')

  const [subjectModal, setSubjectModal] = useState({ open: false, item: null })
  const [confirmState, setConfirmState] = useState(null)
  const [confirmBusy, setConfirmBusy] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const [actionError, setActionError] = useState('')

  const isSuperAdmin = previewRole === 'SUPER_ADMIN'
  const departmentCode = data?.identity?.departmentCode || 'CSE'
  const effectiveDeptFilter = isSuperAdmin ? departmentFilter : departments[0]?.id || ''

  const deptMap = new Map(departments.map((d) => [d.id, d]))
  const branchMap = new Map(branches.map((b) => [b.id, b]))
  const classMap = new Map(classes.map((c) => [c.id, c]))

  const availableBranches = effectiveDeptFilter
    ? branches.filter((b) => b.departmentId === effectiveDeptFilter)
    : branches
  const maxYears = Math.max(4, ...availableBranches.map((b) => Number(b.durationYears) || 4))
  const semesterOptions = Array.from({ length: maxYears * 2 }, (_, i) => i + 1)

  const query = searchQuery.trim().toLowerCase()
  const filteredSubjects = subjects.filter((subj) => {
    if (effectiveDeptFilter && subj.departmentId !== effectiveDeptFilter) return false
    if (branchFilter && subj.branchId !== branchFilter) return false
    if (semesterFilter && Number(subj.semester) !== Number(semesterFilter)) return false
    if (typeFilter && subj.subjectType !== typeFilter) return false
    if (statusFilter === 'active' && !subj.isActive) return false
    if (statusFilter === 'inactive' && subj.isActive) return false
    if (!query) return true
    return (
      subj.code.toLowerCase().includes(query) ||
      subj.name.toLowerCase().includes(query) ||
      (subj.description || '').toLowerCase().includes(query)
    )
  })

  const activeSubject =
    filteredSubjects.find((s) => s.id === selectedSubjectId) ||
    subjects.find((s) => s.id === selectedSubjectId) ||
    filteredSubjects[0] ||
    subjects[0] ||
    null

  const totalSubjects = subjects.length
  const activeSubjectsCount = subjects.filter((s) => s.isActive).length
  const inactiveSubjectsCount = totalSubjects - activeSubjectsCount
  const totalOfferingsCount = subjects.reduce((sum, s) => sum + (s.offeredClassIds?.length || 0), 0)

  const overviewCards = [
    { label: 'Total Subjects', value: totalSubjects },
    { label: 'Active Subjects', value: activeSubjectsCount },
    { label: 'Inactive Subjects', value: inactiveSubjectsCount },
    { label: 'Total Class Offerings', value: totalOfferingsCount },
  ]

  const subjectColumns = [
    {
      key: 'code',
      header: 'Subject Code',
      render: (row) => <span className="font-semibold text-abes-maroon">{row.code}</span>,
    },
    {
      key: 'name',
      header: 'Subject Name',
      render: (row) => (
        <div>
          <p className="font-medium text-abes-navy">{row.name}</p>
          {row.description && (
            <p className="line-clamp-1 text-xs text-abes-muted">{row.description}</p>
          )}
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
      key: 'semester',
      header: 'Sem',
      align: 'right',
      render: (row) => <span className="text-xs font-medium text-abes-navy">S{row.semester}</span>,
    },
    {
      key: 'subjectType',
      header: 'Type',
      render: (row) => (
        <span className="text-xs font-semibold text-abes-navy">{row.subjectType}</span>
      ),
    },
    {
      key: 'credits',
      header: 'Credits',
      align: 'right',
      render: (row) => <span className="text-xs text-abes-text">{row.credits}</span>,
    },
    {
      key: 'maxMarks',
      header: 'Max Marks',
      align: 'right',
      render: (row) => <span className="text-xs text-abes-text">{row.maxMarks}</span>,
    },
    {
      key: 'offerings',
      header: 'Offerings',
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-abes-navy">{row.offeredClassIds?.length || 0}</span>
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
            onClick={() => setSubjectModal({ open: true, item: row })}
            className="inline-flex items-center gap-1 rounded-md border border-abes-border bg-abes-bg px-2.5 py-1 text-xs font-semibold text-abes-navy hover:bg-abes-border/50"
          >
            <Edit3 className="h-3 w-3" />
            Edit
          </button>
          <button
            type="button"
            onClick={() =>
              setConfirmState({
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

  const handleConfirmStatus = async () => {
    if (!confirmState) return
    setConfirmBusy(true)
    setActionError('')
    setStatusMessage('')
    try {
      await setSubjectStatus(confirmState.item.id, confirmState.nextActive)
      setStatusMessage(
        `Subject ${confirmState.item.code} marked ${
          confirmState.nextActive ? 'Active' : 'Inactive'
        }.`
      )
      setConfirmState(null)
    } catch (err) {
      setActionError(err?.message || 'Unable to update subject status.')
    } finally {
      setConfirmBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Subject Management"
        description={
          isSuperAdmin
            ? 'Configure subjects, credits, maximum marks, and class offerings across departments.'
            : `Manage subjects and class offerings within ${departmentCode}.`
        }
        icon={BookOpen}
        previewRole={previewRole}
        departmentCode={departmentCode}
        actions={
          <button
            type="button"
            onClick={() => setSubjectModal({ open: true, item: null })}
            className="inline-flex items-center gap-1.5 rounded-md bg-abes-maroon px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            Create Subject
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
        aria-label="Subject overview metrics"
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
        searchPlaceholder="Search by subject code or name..."
        filters={[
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
            id: 'subjectType',
            ariaLabel: 'Filter by subject type',
            value: typeFilter,
            onChange: setTypeFilter,
            options: [
              { value: '', label: 'All Types' },
              ...SUBJECT_TYPES.map((t) => ({ value: t, label: t })),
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
        columns={subjectColumns}
        rows={filteredSubjects}
        selectedRowId={activeSubject?.id}
        onRowClick={(row) => setSelectedSubjectId(row.id)}
        loading={loading}
        emptyMessage="No subjects match the selected filters."
        minWidthClass="min-w-[960px]"
      />

      {activeSubject && (
        <section className="space-y-4 rounded-2xl border border-abes-border bg-abes-surface p-5 shadow-xs sm:p-6">
          <div className="flex flex-col gap-3 border-b border-abes-border pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-abes-bg text-abes-maroon">
                <Layers className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold text-abes-navy">
                    {activeSubject.code} — {activeSubject.name}
                  </h3>
                  <StatusTextBadge isActive={activeSubject.isActive} />
                </div>
                <p className="mt-0.5 text-xs text-abes-muted">
                  {deptMap.get(activeSubject.departmentId)?.code} •{' '}
                  {branchMap.get(activeSubject.branchId)?.code} • Semester {activeSubject.semester}{' '}
                  • {activeSubject.subjectType} • {activeSubject.credits} Credits •{' '}
                  {activeSubject.maxMarks} Max Marks
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSubjectModal({ open: true, item: activeSubject })}
              className="inline-flex items-center gap-1.5 rounded-md border border-abes-border bg-abes-bg px-3.5 py-2 text-xs font-semibold text-abes-navy hover:bg-abes-border/50"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Edit Subject &amp; Offerings
            </button>
          </div>

          <div>
            <h4 className="text-xs font-semibold tracking-wider text-abes-navy uppercase">
              Offered Classes ({activeSubject.offeredClassIds?.length || 0})
            </h4>
            {!activeSubject.offeredClassIds?.length ? (
              <p className="mt-2 text-xs text-abes-muted">
                No classes are currently linked to this subject.
              </p>
            ) : (
              <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {activeSubject.offeredClassIds.map((cid) => {
                  const cls = classMap.get(cid)
                  return (
                    <div
                      key={cid}
                      className="rounded-xl border border-abes-border bg-abes-bg/60 px-3.5 py-2.5 text-xs"
                    >
                      <p className="font-semibold text-abes-maroon">
                        {cls ? `${cls.sectionCode} — ${cls.displayName}` : cid}
                      </p>
                      {cls && (
                        <p className="mt-0.5 text-abes-muted">
                          Year {cls.academicYear} • Semester {cls.semester}
                          {cls.room ? ` • Room: ${cls.room}` : ''}
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {subjectModal.open && (
        <SubjectFormModal
          initialSubject={subjectModal.item}
          departments={departments}
          branches={branches}
          classes={classes}
          isDeptAdmin={!isSuperAdmin}
          onClose={() => setSubjectModal({ open: false, item: null })}
          onSubmit={async (payload) => {
            setActionError('')
            if (subjectModal.item) {
              await updateSubject(subjectModal.item.id, payload)
              setStatusMessage(`Updated subject ${payload.code}.`)
            } else {
              const created = await createSubject(payload)
              setSelectedSubjectId(created.id)
              setStatusMessage(`Created subject ${created.code}.`)
            }
          }}
        />
      )}

      {confirmState && (
        <ConfirmActionModal
          title={`${confirmState.nextActive ? 'Activate' : 'Deactivate'} Subject (${confirmState.item.code})`}
          message={`Are you sure you want to ${
            confirmState.nextActive ? 'activate' : 'deactivate'
          } "${confirmState.item.name}"?`}
          detail="Deactivation is non-destructive: all linked class offerings and historical academic records remain preserved."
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
