export default function StatusTextBadge({ isActive }) {
  return (
    <span
      className={`text-xs font-semibold ${
        isActive ? 'text-emerald-700 dark:text-emerald-400' : 'text-abes-muted'
      }`}
    >
      {isActive ? 'Active' : 'Inactive'}
    </span>
  )
}
