import AdminModal from './AdminModal'

export default function ConfirmActionModal({
  title,
  message,
  detail,
  confirmLabel = 'Confirm',
  confirmVariant = 'maroon',
  busy = false,
  onCancel,
  onConfirm,
}) {
  return (
    <AdminModal
      title={title}
      onClose={onCancel}
      maxWidthClass="max-w-md"
      footer={
        <>
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="rounded-md border border-abes-border bg-abes-bg px-4 py-2 text-xs font-semibold text-abes-muted hover:text-abes-navy disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={`rounded-md px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50 ${
              confirmVariant === 'navy' ? 'bg-abes-navy' : 'bg-abes-maroon'
            }`}
          >
            {busy ? 'Processing...' : confirmLabel}
          </button>
        </>
      }
    >
      <p className="text-sm text-abes-text">{message}</p>
      {detail && (
        <p className="mt-2 rounded-md border border-abes-border bg-abes-bg/70 px-3 py-2 text-xs text-abes-muted">
          {detail}
        </p>
      )}
    </AdminModal>
  )
}
