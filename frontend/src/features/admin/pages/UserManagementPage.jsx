import { useMemo, useState } from 'react'
import { CheckCircle2, Edit3, Plus, Power, Shield, ShieldCheck, Users } from 'lucide-react'
import { useAdminData } from '../../../hooks/useAdminData'
import { isAdminLocalMockMode } from '../../../services/adminService'
import AdminDataTable from '../components/AdminDataTable'
import AdminFilterBar from '../components/AdminFilterBar'
import AdminPageHeader from '../components/AdminPageHeader'
import ConfirmActionModal from '../components/ConfirmActionModal'
import StatusTextBadge from '../components/StatusTextBadge'
import UserFormModal from '../components/UserFormModal'

export default function UserManagementPage() {
  const {
    data,
    departments,
    faculty,
    students,
    adminUsers,
    previewRole,
    loading,
    error,
    createAdminUser,
    updateAdminUser,
    setAdminUserStatus,
  } = useAdminData()

  const isLocalMock = isAdminLocalMockMode()
  const departmentCode = data?.identity?.departmentCode || 'ALL'

  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('ALL')
  const [deptFilter, setDeptFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [selectedUserId, setSelectedUserId] = useState('')

  const [userModal, setUserModal] = useState(null)
  const [confirmTarget, setConfirmTarget] = useState(null)
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState({ type: '', text: '' })

  const deptMap = useMemo(() => new Map(departments.map((d) => [d.id, d])), [departments])
  const facultyMap = useMemo(() => new Map(faculty.map((f) => [f.id, f])), [faculty])
  const studentMap = useMemo(() => new Map(students.map((s) => [s.id, s])), [students])

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase()
    return adminUsers.filter((u) => {
      if (roleFilter !== 'ALL' && u.role !== roleFilter) return false
      if (deptFilter !== 'ALL' && u.departmentId !== deptFilter) return false
      if (statusFilter === 'ACTIVE' && !u.isActive) return false
      if (statusFilter === 'INACTIVE' && u.isActive) return false
      if (q) {
        const hay = [u.displayName, u.email, u.username, u.role]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [adminUsers, roleFilter, deptFilter, statusFilter, search])

  const selectedUser = useMemo(
    () => filteredUsers.find((u) => u.id === selectedUserId) || filteredUsers[0] || null,
    [filteredUsers, selectedUserId]
  )

  const handleToggleStatus = async () => {
    if (!confirmTarget) return
    setBusy(true)
    setFeedback({ type: '', text: '' })
    try {
      await setAdminUserStatus(confirmTarget.id, !confirmTarget.isActive)
      setConfirmTarget(null)
      setFeedback({
        type: 'success',
        text: `User "${confirmTarget.displayName}" ${confirmTarget.isActive ? 'deactivated' : 'activated'}.`,
      })
    } catch (err) {
      const msg = err?.response?.data?.message
      setFeedback({
        type: 'error',
        text: (Array.isArray(msg) ? msg.join(' • ') : msg) || err?.message || 'Unable to update user status.',
      })
      setConfirmTarget(null)
    } finally {
      setBusy(false)
    }
  }

  const columns = [
    {
      key: 'user',
      header: 'User',
      render: (row) => (
        <div>
          <p className="font-semibold text-abes-navy">{row.displayName}</p>
          <p className="text-xs text-abes-muted">
            {row.email} {row.username ? `• @${row.username}` : ''}
          </p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (row) => <span className="text-xs font-semibold text-abes-maroon">{row.role}</span>,
    },
    {
      key: 'scope',
      header: 'Department / Linked Profile',
      render: (row) => {
        const dept = row.departmentId ? deptMap.get(row.departmentId) : null
        const fac = row.linkedFacultyId ? facultyMap.get(row.linkedFacultyId) : null
        const stu = row.linkedStudentId ? studentMap.get(row.linkedStudentId) : null
        const scopeLabel = dept
          ? `${dept.code} — ${dept.name}`
          : row.departmentScope
            ? `${row.departmentScope} Department`
            : 'College-Wide'
        const linkedText = fac
          ? `${fac.employeeCode} (${fac.fullName})`
          : stu
            ? `${stu.rollNumber} (${stu.fullName})`
            : row.linkedLabel
        return (
          <div>
            <p className="text-xs font-medium text-abes-navy">{scopeLabel}</p>
            {linkedText && <p className="text-[11px] text-abes-muted">Linked: {linkedText}</p>}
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
          {isLocalMock && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setUserModal({ mode: 'edit', user: row })
              }}
              className="inline-flex items-center gap-1 rounded-md border border-abes-border bg-abes-bg px-2.5 py-1 text-xs font-medium text-abes-navy hover:border-abes-maroon"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Edit
            </button>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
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

  const summaryCards = [
    { label: isLocalMock ? 'Total Synthetic Users' : 'Total Users', value: adminUsers.length, icon: Users },
    {
      label: 'Active Users',
      value: adminUsers.filter((u) => u.isActive).length,
      icon: CheckCircle2,
    },
    {
      label: 'Super Admins',
      value: adminUsers.filter((u) => u.role === 'SUPER_ADMIN' && u.isActive).length,
      icon: ShieldCheck,
    },
    {
      label: 'Dept Admins',
      value: adminUsers.filter((u) => u.role === 'DEPARTMENT_ADMIN' && u.isActive).length,
      icon: Shield,
    },
  ]

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="User & Access Management"
        description={
          isLocalMock
            ? 'Super Admin-only synthetic access directory. Distinct from live authentication credentials and backend session provisioning.'
            : 'Super Admin-only account directory and provisioning. All creations and status updates are audited.'
        }
        icon={Shield}
        previewRole={previewRole}
        departmentCode={departmentCode}
        actions={
          <button
            type="button"
            onClick={() => setUserModal({ mode: 'create', user: null })}
            className="inline-flex items-center gap-1.5 rounded-md bg-abes-maroon px-3.5 py-2 text-xs font-semibold text-white hover:bg-abes-maroon/90"
          >
            <Plus className="h-4 w-4" />
            {isLocalMock ? 'Add Synthetic User' : 'Create User'}
          </button>
        }
      />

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

      <AdminFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search name, email, or username..."
        filters={[
          {
            id: 'role',
            ariaLabel: 'Filter by role',
            value: roleFilter,
            onChange: setRoleFilter,
            options: [
              { value: 'ALL', label: 'All Roles' },
              { value: 'SUPER_ADMIN', label: 'SUPER_ADMIN' },
              { value: 'ADMIN', label: 'ADMIN' },
              { value: 'DEPARTMENT_ADMIN', label: 'DEPARTMENT_ADMIN' },
              { value: 'FACULTY', label: 'FACULTY' },
              { value: 'STUDENT', label: 'STUDENT' },
            ],
          },
          {
            id: 'department',
            ariaLabel: 'Filter by department',
            value: deptFilter,
            onChange: setDeptFilter,
            options: [
              { value: 'ALL', label: 'All Departments' },
              ...departments.map((d) => ({ value: d.id, label: `${d.code} — ${d.name}` })),
            ],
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
        ]}
      />

      <AdminDataTable
        columns={columns}
        rows={filteredUsers}
        selectedRowId={selectedUser?.id}
        onRowClick={(row) => setSelectedUserId(row.id)}
        loading={loading}
        emptyMessage={
          isLocalMock
            ? 'No synthetic user records match the active filters.'
            : 'No user accounts match the active filters.'
        }
      />

      {selectedUser && (
        <section className="rounded-2xl border border-abes-border bg-abes-surface p-6 shadow-xs">
          <h3 className="text-base font-semibold text-abes-navy">Access Summary</h3>
          <dl className="mt-4 grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
            <div>
              <dt className="text-abes-muted">Display Name</dt>
              <dd className="mt-0.5 font-semibold text-abes-navy">{selectedUser.displayName}</dd>
            </div>
            <div>
              <dt className="text-abes-muted">Email</dt>
              <dd className="mt-0.5 font-medium text-abes-navy">{selectedUser.email}</dd>
            </div>
            <div>
              <dt className="text-abes-muted">Role & Scope</dt>
              <dd className="mt-0.5 font-semibold text-abes-maroon">
                {selectedUser.role}
                {selectedUser.departmentId
                  ? ` (${deptMap.get(selectedUser.departmentId)?.code || selectedUser.departmentId})`
                  : selectedUser.departmentScope
                    ? ` (${selectedUser.departmentScope})`
                    : ' (College-Wide)'}
              </dd>
            </div>
          </dl>
        </section>
      )}

      {userModal && (
        <UserFormModal
          mode={userModal.mode}
          initialUser={userModal.user}
          departments={departments}
          faculty={faculty}
          students={students}
          onClose={() => setUserModal(null)}
          onSubmit={async (payload) => {
            if (userModal.mode === 'edit' && userModal.user) {
              await updateAdminUser(userModal.user.id, payload)
              setFeedback({
                type: 'success',
                text: isLocalMock ? 'Synthetic user record updated.' : 'User account updated.',
              })
            } else {
              await createAdminUser(payload)
              setFeedback({
                type: 'success',
                text: isLocalMock ? 'Synthetic user record created.' : 'User account created.',
              })
            }
          }}
        />
      )}

      {confirmTarget && (
        <ConfirmActionModal
          title={confirmTarget.isActive ? 'Deactivate User Record' : 'Activate User Record'}
          message={
            confirmTarget.isActive
              ? isLocalMock
                ? 'Deactivating revokes synthetic access in this directory while preserving linked records.'
                : 'Deactivating immediately revokes active sessions and blocks sign-in while preserving records.'
              : isLocalMock
                ? 'Reactivating restores synthetic access for this directory entry.'
                : 'Reactivating allows this user to sign in again.'
          }
          detail={`${confirmTarget.displayName} (${confirmTarget.role})`}
          confirmLabel={confirmTarget.isActive ? 'Deactivate' : 'Activate'}
          busy={busy}
          onCancel={() => setConfirmTarget(null)}
          onConfirm={handleToggleStatus}
        />
      )}
    </div>
  )
}
