import { Eye } from 'lucide-react'
import { useAdminData } from '../../../hooks/useAdminData'
import DemoDataBadge from '../../faculty/components/DemoDataBadge'
import DepartmentScopeBadge from './DepartmentScopeBadge'

export default function AdminModulePlaceholder({
  title,
  description,
  icon: Icon,
  viewOnlyForDeptAdmin = false,
  deptViewOnlyNote,
  superAdminCapabilityNote,
}) {
  const { data, previewRole } = useAdminData()
  const isDeptAdmin = previewRole === 'DEPARTMENT_ADMIN'
  const departmentCode = data?.identity?.departmentCode || 'CSE'
  const showViewOnly = isDeptAdmin && viewOnlyForDeptAdmin

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-abes-border bg-abes-surface p-6 shadow-xs">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            {Icon && (
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-abes-bg text-abes-maroon">
                <Icon className="h-6 w-6" />
              </div>
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-semibold text-abes-navy">{title}</h2>
                <DemoDataBadge visible={import.meta.env.DEV} />
                {showViewOnly && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-abes-border bg-abes-bg px-2 py-0.5 text-[11px] font-semibold text-abes-navy">
                    <Eye className="h-3 w-3 text-abes-maroon" />
                    View-Only Access
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-abes-muted">{description}</p>
            </div>
          </div>

          <DepartmentScopeBadge previewRole={previewRole} departmentCode={departmentCode} />
        </div>
      </section>

      <section className="rounded-2xl border border-dashed border-abes-border bg-abes-surface p-8 shadow-xs">
        <p className="text-xs font-semibold tracking-wider text-abes-maroon uppercase">
          Phase 1 Foundation Placeholder
        </p>
        <h3 className="mt-1.5 text-base font-semibold text-abes-navy">
          {showViewOnly
            ? `${title} — Read-Only Preview (${departmentCode})`
            : `${title} Module Planned for Subsequent Phase`}
        </h3>
        <p className="mt-2 max-w-2xl text-sm text-abes-muted">
          {showViewOnly && deptViewOnlyNote
            ? deptViewOnlyNote
            : !isDeptAdmin && superAdminCapabilityNote
              ? superAdminCapabilityNote
              : 'This module’s navigation, route protection, and scope boundaries are established. Full workflows and data management controls will be implemented in the next phase.'}
        </p>
      </section>
    </div>
  )
}
