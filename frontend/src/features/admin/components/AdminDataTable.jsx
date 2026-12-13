export default function AdminDataTable({
  columns = [],
  rows = [],
  rowKey = (row) => row.id,
  onRowClick,
  selectedRowId,
  loading = false,
  emptyMessage = 'No records found.',
  minWidthClass = 'min-w-[680px]',
}) {
  if (loading) {
    return (
      <div className="rounded-2xl border border-abes-border bg-abes-surface p-8 text-center text-sm text-abes-muted shadow-xs">
        Loading records...
      </div>
    )
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-abes-border bg-abes-surface shadow-xs">
      <div className="overflow-x-auto">
        <table className={`w-full ${minWidthClass} text-left text-sm`}>
          <thead className="bg-abes-bg text-xs font-semibold text-abes-navy uppercase">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-5 py-3 ${col.align === 'right' ? 'text-right' : 'text-left'}`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-abes-border">
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-6 py-10 text-center text-xs text-abes-muted"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              rows.map((row) => {
                const key = rowKey(row)
                const isSelected = selectedRowId && selectedRowId === key
                return (
                  <tr
                    key={key}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={`transition-colors ${
                      onRowClick ? 'cursor-pointer hover:bg-abes-bg/50' : 'hover:bg-abes-bg/30'
                    } ${isSelected ? 'bg-abes-maroon/5' : ''}`}
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={`px-5 py-3.5 ${col.align === 'right' ? 'text-right' : 'text-left'}`}
                      >
                        {col.render ? col.render(row) : row[col.key]}
                      </td>
                    ))}
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
