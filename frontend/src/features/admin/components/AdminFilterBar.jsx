import { Search } from 'lucide-react'

export default function AdminFilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  filters = [],
  children = null,
}) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-abes-border bg-abes-surface p-4 shadow-xs sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
      <div className="relative w-full sm:w-72">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-abes-muted" />
        <input
          type="search"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          className="w-full rounded-md border border-abes-border bg-abes-bg py-2 pr-3 pl-9 text-xs text-abes-text placeholder:text-abes-muted focus:border-abes-maroon focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {filters.map((filter) => (
          <select
            key={filter.id}
            aria-label={filter.ariaLabel || filter.id}
            value={filter.value}
            onChange={(e) => filter.onChange(e.target.value)}
            className="rounded-md border border-abes-border bg-abes-bg px-3 py-2 text-xs font-medium text-abes-navy focus:border-abes-maroon focus:outline-none"
          >
            {filter.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        ))}
        {children}
      </div>
    </div>
  )
}
