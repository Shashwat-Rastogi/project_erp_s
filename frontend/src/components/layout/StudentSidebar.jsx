import { useEffect } from 'react'
import { NavLink } from 'react-router'
import {
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  User,
  X,
} from 'lucide-react'

const NAV_ITEMS = [
  { label: 'Overview', to: '/student', icon: LayoutDashboard, end: true },
  { label: 'Attendance', to: '/student/attendance', icon: ClipboardCheck, end: false },
  { label: 'Classes', to: '/student/classes', icon: BookOpen, end: false },
  { label: 'Calendar', to: '/student/calendar', icon: Calendar, end: false },
  { label: 'Profile', to: '/student/profile', icon: User, end: false },
]

export default function StudentSidebar({ mobileOpen, onMobileClose, collapsed, onToggleCollapse }) {
  useEffect(() => {
    if (!mobileOpen) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onMobileClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [mobileOpen, onMobileClose])

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-abes-navy/30 backdrop-blur-[1px] lg:hidden"
          onClick={onMobileClose}
          aria-hidden="true"
        />
      )}

      <aside
        id="student-sidebar"
        aria-label="Student navigation"
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-abes-border bg-abes-surface transition-all duration-200 lg:relative lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } ${collapsed ? 'w-64 lg:w-20' : 'w-64'}`}
      >
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
          className="hidden lg:inline-flex absolute -right-3 top-5 z-10 h-6 w-6 items-center justify-center rounded-full border border-abes-border bg-abes-surface text-abes-muted shadow-xs transition-colors hover:bg-abes-bg hover:text-abes-navy"
        >
          {collapsed ? (
            <ChevronRight className="h-3.5 w-3.5" />
          ) : (
            <ChevronLeft className="h-3.5 w-3.5" />
          )}
        </button>

        <div
          className={`flex h-16 items-center justify-between border-b border-abes-border px-4 ${
            collapsed ? 'lg:justify-center lg:px-2' : ''
          }`}
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-abes-maroon text-white shadow-xs">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className={`min-w-0 ${collapsed ? 'lg:hidden' : ''}`}>
              <p className="truncate text-sm font-semibold tracking-tight text-abes-navy">
                ABES ERP
              </p>
              <p className="truncate text-xs text-abes-muted">Student Portal</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onMobileClose}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-abes-muted hover:bg-abes-bg hover:text-abes-text lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4" aria-label="Main menu">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onMobileClose}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-abes-maroon text-white shadow-xs'
                      : 'text-abes-muted hover:bg-abes-bg hover:text-abes-navy'
                  } ${collapsed ? 'lg:justify-center lg:px-2' : ''}`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`h-5 w-5 shrink-0 ${
                        isActive ? 'text-abes-gold' : 'text-abes-muted group-hover:text-abes-navy'
                      }`}
                    />
                    <span className={collapsed ? 'lg:hidden' : ''}>{item.label}</span>
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>

        <div className="border-t border-abes-border p-3">
          <div
            className={`flex items-center gap-2.5 rounded-xl bg-abes-bg px-3 py-2.5 ${
              collapsed ? 'lg:justify-center lg:px-2' : ''
            }`}
          >
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-abes-gold" />
            {!collapsed && (
              <span className="truncate text-xs font-medium text-abes-navy">
                ABES Engineering College
              </span>
            )}
          </div>
        </div>
      </aside>
    </>
  )
}
