import { useState } from 'react'
import {
  ArrowLeftRight,
  CheckCircle2,
  Edit3,
  FileSpreadsheet,
  History,
  Plus,
  Users,
} from 'lucide-react'
import { useAdminData } from '../../../hooks/useAdminData'
import { exportAdminStudentsWorkbook } from '../../../lib/excelExport'
import AdminDataTable from '../components/AdminDataTable'
import AdminFilterBar from '../components/AdminFilterBar'
import AdminPageHeader from '../components/AdminPageHeader'
import ConfirmActionModal from '../components/ConfirmActionModal'
import StatusTextBadge from '../components/StatusTextBadge'
import StudentFormModal from '../components/StudentFormModal'
import StudentTransferModal from '../components/StudentTransferModal'

export default function StudentManagementPage() {
  const {
    data,
    departments,
    branches,
    academicSessions,
    classes,
    groups,
    subjects,
    students,
    studentEnrollments,
    previewRole,
    loading,
    error,
    createStudent,
    updateStudent,
    setStudentStatus,
    transferStudent,
  } = useAdminData()

  const [searchQuery, setSearchQuery] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('')
  const [branchFilter, setBranchFilter] = useState('')
  const [sessionFilter, setSessionFilter] = useState('')
  const [yearFilter, setYearFilter] = useState('')
  const [semesterFilter, setSemesterFilter] = useState('')
  const [classFilter, setClassFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedStudentId, setSelectedStudentId] = useState('')

  const [studentModal, setStudentModal] = useState({ open: false, item: null })
  const [transferModal, setTransferModal] = useState({ open: false, item: null })
  const [confirmState, setConfirmState] = useState(null)
  const [confirmBusy, setConfirmBusy] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const [actionError, setActionError] = useState('')

  const isSuperAdmin = previewRole === 'SUPER_ADMIN'
  const departmentCode = data?.identity?.departmentCode || 'CSE'
  const effectiveDeptFilter = isSuperAdmin ? departmentFilter : departments[0]?.id || ''

  const deptMap = new Map(departments.map((d) => [d.id, d]))
  const branchMap = new Map(branches.map((b) => [b.id, b]))
  const sessionMap = new Map(academicSessions.map((s) => [s.id, s]))
  const classMap = new Map(classes.map((c) => [c.id, c]))
  const groupMap = new Map(groups.map((g) => [g.id, g]))
  const subjectMap = new Map(subjects.map((s) => [s.id, s]))

  const availableBranches = effectiveDeptFilter
    ? branches.filter((b) => b.departmentId === effectiveDeptFilter)
    : branches
  const availableClasses = effectiveDeptFilter
    ? classes.filter((c) => c.departmentId === effectiveDeptFilter)
    : classes

  const query = searchQuery.trim().toLowerCase()
  const filteredStudents = students.filter((stu) => {
    if (effectiveDeptFilter && stu.departmentId !== effectiveDeptFilter) return false
    if (branchFilter && stu.branchId !== branchFilter) return false
    if (sessionFilter && stu.sessionId !== sessionFilter) return false
    if (yearFilter && Number(stu.academicYear) !== Number(yearFilter)) return false
    if (semesterFilter && Number(stu.semester) !== Number(semesterFilter)) return false
    if (classFilter && stu.classId !== classFilter) return false
    if (statusFilter === 'active' && !stu.isActive) return false
    if (statusFilter === 'inactive' && stu.isActive) return false
    if (!query) return true
    return (
      stu.rollNumber.toLowerCase().includes(query) ||
      stu.admissionNo.toLowerCase().includes(query) ||
      stu.fullName.toLowerCase().includes(query) ||
      stu.email.toLowerCase().includes(query)
    )
  })

  const activeStudent =
    filteredStudents.find((s) => s.id === selectedStudentId) ||
    students.find((s) => s.id === selectedStudentId) ||
    filteredStudents[0] ||
    students[0] ||
    null

  const selectedHistory = activeStudent
    ? studentEnrollments
        .filter((e) => e.studentId === activeStudent.id)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    : []

  const totalStudents = students.length
  const activeStudentsCount = students.filter((s) => s.isActive).length
  const inactiveStudentsCount = totalStudents - activeStudentsCount

  const overviewCards = [
    { label: 'Total Students', value: totalStudents },
    { label: 'Active Students', value: activeStudentsCount },
    { label: 'Inactive Students', value: inactiveStudentsCount },
    { label: 'Enrollment Records', value: studentEnrollments.length },
  ]

  const studentColumns = [
    {
      key: 'rollNumber',
      header: 'Roll Number',
      render: (row) => (
        <div>
          <p className="font-semibold text-abes-maroon">{row.rollNumber}</p>
          <p className="text-[11px] text-abes-muted">{row.admissionNo}</p>
        </div>
      ),
    },
    {
      key: 'fullName',
      header: 'Student',
      render: (row) => (
        <div>
          <p className="font-medium text-abes-navy">{row.fullName}</p>
          <p className="text-xs text-abes-muted">{row.email}</p>
        </div>
      ),
    },
    {
      key: 'placement',
      header: 'Department / Branch',
      render: (row) => (
        <span className="text-xs text-abes-text">
          <strong className="text-abes-navy">{deptMap.get(row.departmentId)?.code}</strong> •{' '}
          {branchMap.get(row.branchId)?.code}
        </span>
      ),
    },
    {
      key: 'class',
      header: 'Class / Group',
      render: (row) => (
        <span className="text-xs font-medium text-abes-navy">
          {classMap.get(row.classId)?.sectionCode || '—'}
          {row.groupName ? ` (${row.groupName})` : ''}
        </span>
      ),
    },
    {
      key: 'sem',
      header: 'Yr / Sem',
      align: 'right',
      render: (row) => (
        <span className="text-xs text-abes-muted">
          Y{row.academicYear} / S{row.semester}
        </span>
      ),
    },
    {
      key: 'subjects',
      header: 'Subjects',
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-abes-navy">{row.enrolledSubjectIds?.length || 0}</span>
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
        <div className="inline-flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => setStudentModal({ open: true, item: row })}
            className="inline-flex items-center gap-1 rounded-md border border-abes-border bg-abes-bg px-2.5 py-1 text-xs font-semibold text-abes-navy hover:bg-abes-border/50"
          >
            <Edit3 className="h-3 w-3" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => setTransferModal({ open: true, item: row })}
            className="inline-flex items-center gap-1 rounded-md border border-abes-border bg-abes-bg px-2.5 py-1 text-xs font-semibold text-abes-navy hover:bg-abes-border/50"
          >
            <ArrowLeftRight className="h-3 w-3" />
            Transfer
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

  const handleExport = async () => {
    setExporting(true)
    setActionError('')
    try {
      const rows = filteredStudents.map((stu) => {
        const sess = sessionMap.get(stu.sessionId)
        return {
          rollNumber: stu.rollNumber,
          admissionNo: stu.admissionNo,
          fullName: stu.fullName,
          email: stu.email,
          phone: stu.phone,
          departmentCode: deptMap.get(stu.departmentId)?.code || '',
          branchCode: branchMap.get(stu.branchId)?.code || '',
          sessionName: sess ? `${sess.name} (${sess.term})` : '',
          academicYear: stu.academicYear,
          semester: stu.semester,
          sectionCode: classMap.get(stu.classId)?.sectionCode || '',
          groupName: stu.groupName,
          enrolledSubjects: (stu.enrolledSubjectIds || [])
            .map((id) => subjectMap.get(id)?.code || id)
            .join(', '),
          isActive: stu.isActive,
        }
      })
      await exportAdminStudentsWorkbook({
        rows,
        filterLabel: isSuperAdmin ? deptMap.get(departmentFilter)?.code || 'All' : departmentCode,
      })
      setStatusMessage('Exported student master list as .xlsx workbook.')
    } catch (err) {
      setActionError(err?.message || 'Unable to export students.')
    } finally {
      setExporting(false)
    }
  }

  const handleConfirmStatus = async () => {
    if (!confirmState) return
    setConfirmBusy(true)
    setActionError('')
    setStatusMessage('')
    try {
      await setStudentStatus(confirmState.item.id, confirmState.nextActive)
      setStatusMessage(
        `Student ${confirmState.item.rollNumber} marked ${
          confirmState.nextActive ? 'Active' : 'Inactive'
        }.`
      )
      setConfirmState(null)
    } catch (err) {
      setActionError(err?.message || 'Unable to update student status.')
    } finally {
      setConfirmBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Student Management"
        description={
          isSuperAdmin
            ? 'Register students, manage subject enrollments, execute section transfers, and export Excel.'
            : `Manage students, enrollments, and section transfers within ${departmentCode}.`
        }
        icon={Users}
        previewRole={previewRole}
        departmentCode={departmentCode}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={exporting || filteredStudents.length === 0}
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-md border border-abes-border bg-abes-bg px-3.5 py-2 text-xs font-semibold text-abes-navy hover:bg-abes-border/50 disabled:opacity-50"
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
              <span>{exporting ? 'Exporting...' : 'Export .xlsx'}</span>
            </button>
            <button
              type="button"
              onClick={() => setStudentModal({ open: true, item: null })}
              className="inline-flex items-center gap-1.5 rounded-md bg-abes-maroon px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
            >
              <Plus className="h-4 w-4" />
              Register Student
            </button>
          </div>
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
        aria-label="Student overview metrics"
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
        searchPlaceholder="Search roll no, admission no, name, or email..."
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
                    setClassFilter('')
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
            id: 'session',
            ariaLabel: 'Filter by session',
            value: sessionFilter,
            onChange: setSessionFilter,
            options: [
              { value: '', label: 'All Sessions' },
              ...academicSessions.map((s) => ({ value: s.id, label: `${s.name} (${s.term})` })),
            ],
          },
          {
            id: 'year',
            ariaLabel: 'Filter by academic year',
            value: yearFilter,
            onChange: setYearFilter,
            options: [
              { value: '', label: 'All Years' },
              ...[1, 2, 3, 4].map((y) => ({ value: String(y), label: `Year ${y}` })),
            ],
          },
          {
            id: 'semester',
            ariaLabel: 'Filter by semester',
            value: semesterFilter,
            onChange: setSemesterFilter,
            options: [
              { value: '', label: 'All Semesters' },
              ...[1, 2, 3, 4, 5, 6, 7, 8].map((s) => ({ value: String(s), label: `Sem ${s}` })),
            ],
          },
          {
            id: 'class',
            ariaLabel: 'Filter by class',
            value: classFilter,
            onChange: setClassFilter,
            options: [
              { value: '', label: 'All Classes' },
              ...availableClasses.map((c) => ({ value: c.id, label: c.sectionCode })),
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
        columns={studentColumns}
        rows={filteredStudents}
        selectedRowId={activeStudent?.id}
        onRowClick={(row) => setSelectedStudentId(row.id)}
        loading={loading}
        emptyMessage="No students match the selected filters."
        minWidthClass="min-w-[960px]"
      />

      {activeStudent && (
        <section className="space-y-4 rounded-2xl border border-abes-border bg-abes-surface p-5 shadow-xs sm:p-6">
          <div className="flex flex-col gap-3 border-b border-abes-border pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-abes-bg text-abes-maroon">
                <History className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold text-abes-navy">
                    {activeStudent.fullName} ({activeStudent.rollNumber})
                  </h3>
                  <StatusTextBadge isActive={activeStudent.isActive} />
                </div>
                <p className="mt-0.5 text-xs text-abes-muted">
                  Admission: {activeStudent.admissionNo} •{' '}
                  {deptMap.get(activeStudent.departmentId)?.code} /{' '}
                  {branchMap.get(activeStudent.branchId)?.code} •{' '}
                  {classMap.get(activeStudent.classId)?.sectionCode}
                  {activeStudent.groupName ? ` (${activeStudent.groupName})` : ''} • Year{' '}
                  {activeStudent.academicYear}, Sem {activeStudent.semester}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setTransferModal({ open: true, item: activeStudent })}
              className="inline-flex items-center gap-1.5 rounded-md border border-abes-border bg-abes-bg px-3.5 py-2 text-xs font-semibold text-abes-navy hover:bg-abes-border/50"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              Transfer Section / Group
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div>
              <h4 className="text-xs font-semibold tracking-wider text-abes-navy uppercase">
                Enrolled Subjects ({activeStudent.enrolledSubjectIds?.length || 0})
              </h4>
              {!activeStudent.enrolledSubjectIds?.length ? (
                <p className="mt-2 text-xs text-abes-muted">No subjects enrolled.</p>
              ) : (
                <ul className="mt-2 space-y-1.5">
                  {activeStudent.enrolledSubjectIds.map((sid) => {
                    const subj = subjectMap.get(sid)
                    return (
                      <li
                        key={sid}
                        className="rounded-md border border-abes-border bg-abes-bg/60 px-3 py-2 text-xs"
                      >
                        <strong className="text-abes-maroon">{subj?.code || sid}</strong> —{' '}
                        <span className="text-abes-navy">{subj?.name || ''}</span>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>

            <div>
              <h4 className="text-xs font-semibold tracking-wider text-abes-navy uppercase">
                Enrollment History ({selectedHistory.length})
              </h4>
              {selectedHistory.length === 0 ? (
                <p className="mt-2 text-xs text-abes-muted">No enrollment history recorded.</p>
              ) : (
                <ul className="mt-2 space-y-1.5">
                  {selectedHistory.map((enr) => {
                    const cls = classMap.get(enr.classId)
                    const grp = enr.groupId ? groupMap.get(enr.groupId) : null
                    return (
                      <li
                        key={enr.id}
                        className="rounded-md border border-abes-border bg-abes-bg/60 px-3 py-2 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-abes-navy">
                            {cls?.sectionCode || enr.classId}
                            {grp ? ` (${grp.name})` : ''} • Y{enr.academicYear} / S{enr.semester}
                          </span>
                          <span
                            className={`text-[11px] font-semibold ${
                              enr.status === 'ACTIVE'
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-abes-muted'
                            }`}
                          >
                            {enr.status}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-abes-muted">
                          {enr.startDate} to {enr.endDate || 'Present'} • {enr.transferReason}
                        </p>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          </div>
        </section>
      )}

      {studentModal.open && (
        <StudentFormModal
          initialStudent={studentModal.item}
          academicSessions={academicSessions}
          departments={departments}
          branches={branches}
          classes={classes}
          groups={groups}
          subjects={subjects}
          isDeptAdmin={!isSuperAdmin}
          onClose={() => setStudentModal({ open: false, item: null })}
          onSubmit={async (payload) => {
            setActionError('')
            if (studentModal.item) {
              await updateStudent(studentModal.item.id, payload)
              setStatusMessage(`Updated student ${payload.rollNumber}.`)
            } else {
              const created = await createStudent(payload)
              setSelectedStudentId(created.id)
              setStatusMessage(`Registered student ${created.rollNumber}.`)
            }
          }}
        />
      )}

      {transferModal.open && transferModal.item && (
        <StudentTransferModal
          student={transferModal.item}
          classes={classes}
          groups={groups}
          onClose={() => setTransferModal({ open: false, item: null })}
          onSubmit={async (transferData) => {
            setActionError('')
            await transferStudent(transferModal.item.id, transferData)
            setStatusMessage(
              `Transferred ${transferModal.item.rollNumber} and preserved enrollment history.`
            )
          }}
        />
      )}

      {confirmState && (
        <ConfirmActionModal
          title={`${confirmState.nextActive ? 'Activate' : 'Deactivate'} Student (${confirmState.item.rollNumber})`}
          message={`Are you sure you want to ${
            confirmState.nextActive ? 'activate' : 'deactivate'
          } "${confirmState.item.fullName}"?`}
          detail="Deactivation preserves all historical enrollment records, attendance, and academic results."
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
