import { useEffect, useRef, useState } from 'react'
import { Bell, ChevronDown, Menu, Search, User } from 'lucide-react'

export default function DashboardHeader({ onOpenMobileMenu }) {
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    if (!dropdownOpen) return undefined
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false)
      }
    }
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('keydown', handleEscape)
    }
  }, [dropdownOpen])

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-abes-border bg-abes-surface px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          aria-controls="student-sidebar"
          className="inline-flex items-center justify-center rounded-xl border border-abes-border bg-abes-surface p-2 text-abes-text hover:bg-abes-bg lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div>
          <h1 className="text-base font-semibold text-abes-navy sm:text-lg">
            Welcome to Student Portal
          </h1>
          <p className="hidden text-xs text-abes-muted sm:block">
            ABES Engineering College — Academic Workspace
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div className="relative hidden md:block">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-abes-muted" />
          <input
            type="search"
            readOnly
            aria-label="Search portal"
            placeholder="Search..."
            className="w-56 rounded-xl border border-abes-border bg-abes-bg py-2 pr-3 pl-9 text-sm text-abes-text placeholder:text-abes-muted focus:border-abes-navy focus:outline-none lg:w-64"
          />
        </div>

        <button
          type="button"
          aria-label="Notifications"
          className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-abes-border bg-abes-surface text-abes-muted transition-colors hover:bg-abes-bg hover:text-abes-navy"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-abes-maroon" />
        </button>

        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setDropdownOpen((prev) => !prev)}
            aria-expanded={dropdownOpen}
            aria-haspopup="menu"
            className="flex items-center gap-2.5 rounded-xl border border-abes-border bg-abes-surface py-1.5 pr-2.5 pl-1.5 text-left transition-colors hover:bg-abes-bg"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-abes-navy text-white">
              <User className="h-4 w-4" />
            </div>
            <div className="hidden sm:block">
              <p className="text-xs font-semibold text-abes-text">Student</p>
              <p className="text-[11px] text-abes-muted">Portal Account</p>
            </div>
            <ChevronDown className="hidden h-4 w-4 text-abes-muted sm:block" />
          </button>

          {dropdownOpen && (
            <div
              role="menu"
              aria-label="Profile menu"
              className="absolute right-0 mt-2 w-48 rounded-xl border border-abes-border bg-abes-surface p-1.5 shadow-md"
            >
              <div className="border-b border-abes-border px-3 py-2">
                <p className="text-xs font-semibold text-abes-navy">Student Account</p>
                <p className="text-[11px] text-abes-muted">Profile options placeholder</p>
              </div>
              <button
                type="button"
                role="menuitem"
                onClick={() => setDropdownOpen(false)}
                className="mt-1 flex w-full items-center rounded-lg px-3 py-2 text-left text-xs font-medium text-abes-text hover:bg-abes-bg"
              >
                Account Preferences
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
