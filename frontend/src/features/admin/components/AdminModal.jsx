import { useEffect } from 'react'
import { X } from 'lucide-react'

export default function AdminModal({
  title,
  subtitle,
  onClose,
  children,
  footer = null,
  maxWidthClass = 'max-w-lg',
}) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div
        className={`max-h-[90vh] w-full ${maxWidthClass} overflow-y-auto rounded-2xl border border-abes-border bg-abes-surface p-6 shadow-xl`}
      >
        <div className="flex items-start justify-between gap-3 border-b border-abes-border pb-3">
          <div>
            <h3 className="text-lg font-semibold text-abes-navy">{title}</h3>
            {subtitle && <p className="mt-0.5 text-xs text-abes-muted">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-md p-1.5 text-abes-muted hover:bg-abes-bg hover:text-abes-navy"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4">{children}</div>

        {footer && (
          <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-abes-border pt-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
