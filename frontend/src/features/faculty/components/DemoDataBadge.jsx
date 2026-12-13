export default function DemoDataBadge({ visible }) {
  if (!visible) return null

  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-abes-gold/50 bg-abes-gold/15 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-abes-navy uppercase">
      <span className="h-1.5 w-1.5 rounded-full bg-abes-gold" />
      DEMO DATA
    </span>
  )
}
