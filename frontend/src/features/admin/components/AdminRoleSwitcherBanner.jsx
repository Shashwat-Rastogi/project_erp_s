import { ShieldCheck } from 'lucide-react'

export default function AdminRoleSwitcherBanner({ previewRole, onSwitchRole }) {
  if (!import.meta.env.DEV) return null

  return (
    <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-abes-gold/50 bg-abes-surface px-5 py-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2.5 text-xs">
        <ShieldCheck className="h-4 w-4 shrink-0 text-abes-maroon" />
        <div>
          <span className="font-semibold text-abes-navy">DEV Admin Role Preview</span>
          <span className="ml-2 text-abes-muted">
            Frontend demonstration only — backend enforces actual authorization
          </span>
        </div>
      </div>

      <div
        role="group"
        aria-label="DEV Admin Role Preview Switcher"
        className="inline-flex items-center gap-1.5 rounded-md border border-abes-border bg-abes-bg p-1"
      >
        <button
          type="button"
          onClick={() => onSwitchRole('SUPER_ADMIN')}
          className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
            previewRole === 'SUPER_ADMIN'
              ? 'bg-abes-maroon text-white'
              : 'text-abes-muted hover:text-abes-navy'
          }`}
        >
          Super Admin
        </button>
        <button
          type="button"
          onClick={() => onSwitchRole('DEPARTMENT_ADMIN')}
          className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
            previewRole === 'DEPARTMENT_ADMIN'
              ? 'bg-abes-navy text-white'
              : 'text-abes-muted hover:text-abes-navy'
          }`}
        >
          Department Admin (CSE)
        </button>
      </div>
    </div>
  )
}
