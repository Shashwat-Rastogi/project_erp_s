import { useState } from 'react'
import { Building2, CheckCircle2, Edit3, GitBranch, Plus } from 'lucide-react'
import { useAdminData } from '../../../hooks/useAdminData'
import AdminDataTable from '../components/AdminDataTable'
import AdminFilterBar from '../components/AdminFilterBar'
import AdminPageHeader from '../components/AdminPageHeader'
import BranchFormModal from '../components/BranchFormModal'
import ConfirmActionModal from '../components/ConfirmActionModal'
import DepartmentFormModal from '../components/DepartmentFormModal'
import StatusTextBadge from '../components/StatusTextBadge'

export default function DepartmentManagementPage() {
  const {
    data,
    departments,
    branches,
    previewRole,
    loading,
    error,
    createDepartment,
    updateDepartment,
    setDepartmentStatus,
    createBranch,
    updateBranch,
    setBranchStatus,
  } = useAdminData()

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedDeptId, setSelectedDeptId] = useState('')
  const [deptModal, setDeptModal] = useState({ open: false, item: null })
  const [branchModal, setBranchModal] = useState({ open: false, item: null })
  const [confirmState, setConfirmState] = useState(null)
  const [confirmBusy, setConfirmBusy] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const [actionError, setActionError] = useState('')

  const isSuperAdmin = previewRole === 'SUPER_ADMIN'
  const departmentCode = data?.identity?.departmentCode || 'CSE'

  const query = searchQuery.trim().toLowerCase()
  const filteredDepartments = departments.filter((dept) => {
    if (statusFilter === 'active' && !dept.isActive) return false
    if (statusFilter === 'inactive' && dept.isActive) return false
    if (!query) return true
    return (
      dept.code.toLowerCase().includes(query) ||
      dept.name.toLowerCase().includes(query) ||
      (dept.description || '').toLowerCase().includes(query)
    )
  })

  const activeDepartment =
    filteredDepartments.find((d) => d.id === selectedDeptId) ||
    departments.find((d) => d.id === selectedDeptId) ||
    filteredDepartments[0] ||
    departments[0] ||
    null

  const departmentBranches = activeDepartment
    ? branches.filter((b) => b.departmentId === activeDepartment.id)
    : []

  const departmentColumns = [
    {
      key: 'code',
      header: 'Code',
      render: (row) => <span className="font-semibold text-abes-maroon">{row.code}</span>,
    },
    {
      key: 'name',
      header: 'Department Name',
      render: (row) => (
        <div>
          <p className="font-medium text-abes-navy">{row.name}</p>
          {row.description && <p className="text-xs text-abes-muted">{row.description}</p>}
        </div>
      ),
    },
    {
      key: 'branchCount',
      header: 'Branches',
      align: 'right',
      render: (row) => <span className="font-semibold text-abes-navy">{row.branchCount}</span>,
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
              <div
                className="inline-flex items-center gap-2"
                onClick={(event) => event.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => setDeptModal({ open: true, item: row })}
                  className="inline-flex items-center gap-1 rounded-md border border-abes-border bg-abes-bg px-2.5 py-1 text-xs font-semibold text-abes-navy hover:bg-abes-border/50"
                >
                  <Edit3 className="h-3 w-3" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setConfirmState({
                      type: 'department',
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

  const branchColumns = [
    {
      key: 'code',
      header: 'Branch Code',
      render: (row) => <span className="font-semibold text-abes-maroon">{row.code}</span>,
    },
    {
      key: 'name',
      header: 'Program / Branch Name',
      render: (row) => <span className="font-medium text-abes-navy">{row.name}</span>,
    },
    {
      key: 'durationYears',
      header: 'Duration',
      align: 'right',
      render: (row) => <span className="text-xs text-abes-text">{row.durationYears} Years</span>,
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
                  onClick={() => setBranchModal({ open: true, item: row })}
                  className="inline-flex items-center gap-1 rounded-md border border-abes-border bg-abes-bg px-2.5 py-1 text-xs font-semibold text-abes-navy hover:bg-abes-border/50"
                >
                  <Edit3 className="h-3 w-3" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setConfirmState({
                      type: 'branch',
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

  const handleConfirmStatusChange = async () => {
    if (!confirmState) return
    setConfirmBusy(true)
    setActionError('')
    setStatusMessage('')
    try {
      if (confirmState.type === 'department') {
        await setDepartmentStatus(confirmState.item.id, confirmState.nextActive)
        setStatusMessage(
          `Department ${confirmState.item.code} marked ${confirmState.nextActive ? 'Active' : 'Inactive'}.`
        )
      } else {
        await setBranchStatus(confirmState.item.id, confirmState.nextActive)
        setStatusMessage(
          `Branch ${confirmState.item.code} marked ${confirmState.nextActive ? 'Active' : 'Inactive'}.`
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
        title="Department & Branch Management"
        description={
          isSuperAdmin
            ? 'Create and manage college departments, degree branches, and active status.'
            : `Read-only overview of your assigned department (${departmentCode}) and its branches.`
        }
        icon={Building2}
        previewRole={previewRole}
        departmentCode={departmentCode}
        viewOnly={!isSuperAdmin}
        actions={
          isSuperAdmin && (
            <button
              type="button"
              onClick={() => setDeptModal({ open: true, item: null })}
              className="inline-flex items-center gap-1.5 rounded-md bg-abes-maroon px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
            >
              <Plus className="h-4 w-4" />
              Create Department
            </button>
          )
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

      <AdminFilterBar
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search departments by code or name..."
        filters={[
          {
            id: 'department-status',
            ariaLabel: 'Filter by department status',
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              { value: 'all', label: 'All Statuses' },
              { value: 'active', label: 'Active Only' },
              { value: 'inactive', label: 'Inactive Only' },
            ],
          },
        ]}
      />

      <AdminDataTable
        columns={departmentColumns}
        rows={filteredDepartments}
        selectedRowId={activeDepartment?.id}
        onRowClick={(row) => setSelectedDeptId(row.id)}
        loading={loading}
        emptyMessage="No departments match your search or status filter."
      />

      {activeDepartment && (
        <section className="space-y-4 rounded-2xl border border-abes-border bg-abes-surface p-5 shadow-xs sm:p-6">
          <div className="flex flex-col gap-3 border-b border-abes-border pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-abes-bg text-abes-maroon">
                <GitBranch className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold text-abes-navy">
                    {activeDepartment.code} — {activeDepartment.name}
                  </h3>
                  <StatusTextBadge isActive={activeDepartment.isActive} />
                </div>
                <p className="mt-0.5 text-xs text-abes-muted">
                  {activeDepartment.description || 'No description provided.'} •{' '}
                  {departmentBranches.length} branch(es) configured
                </p>
              </div>
            </div>

            {isSuperAdmin && (
              <button
                type="button"
                onClick={() => setBranchModal({ open: true, item: null })}
                className="inline-flex items-center gap-1.5 rounded-md bg-abes-navy px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Branch
              </button>
            )}
          </div>

          <AdminDataTable
            columns={branchColumns}
            rows={departmentBranches}
            loading={false}
            emptyMessage={`No branches configured under ${activeDepartment.code} yet.`}
            minWidthClass="min-w-[580px]"
          />
        </section>
      )}

      {deptModal.open && isSuperAdmin && (
        <DepartmentFormModal
          initialDepartment={deptModal.item}
          onClose={() => setDeptModal({ open: false, item: null })}
          onSubmit={async (payload) => {
            setActionError('')
            if (deptModal.item) {
              await updateDepartment(deptModal.item.id, payload)
              setStatusMessage(`Updated department ${payload.code}.`)
            } else {
              const created = await createDepartment(payload)
              setSelectedDeptId(created.id)
              setStatusMessage(`Created department ${created.code}.`)
            }
          }}
        />
      )}

      {branchModal.open && isSuperAdmin && (
        <BranchFormModal
          initialBranch={branchModal.item}
          departments={departments}
          defaultDepartmentId={activeDepartment?.id}
          onClose={() => setBranchModal({ open: false, item: null })}
          onSubmit={async (payload) => {
            setActionError('')
            if (branchModal.item) {
              await updateBranch(branchModal.item.id, payload)
              setStatusMessage(`Updated branch ${payload.code}.`)
            } else {
              const created = await createBranch(payload)
              setStatusMessage(`Created branch ${created.code}.`)
            }
          }}
        />
      )}

      {confirmState && isSuperAdmin && (
        <ConfirmActionModal
          title={`${confirmState.nextActive ? 'Activate' : 'Deactivate'} ${
            confirmState.type === 'department' ? 'Department' : 'Branch'
          } (${confirmState.item.code})`}
          message={`Are you sure you want to ${
            confirmState.nextActive ? 'activate' : 'deactivate'
          } "${confirmState.item.name}"?`}
          detail="Deactivation is non-destructive: all linked branches, classes, faculty, and historical student records remain preserved."
          confirmLabel={confirmState.nextActive ? 'Activate' : 'Deactivate'}
          confirmVariant={confirmState.nextActive ? 'navy' : 'maroon'}
          busy={confirmBusy}
          onCancel={() => setConfirmState(null)}
          onConfirm={handleConfirmStatusChange}
        />
      )}
    </div>
  )
}
