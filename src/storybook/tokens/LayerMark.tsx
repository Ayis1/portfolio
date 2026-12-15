/** The layer diagram in miniature, the size of an icon. 3 lights all of them. */
export function LayerMark({ active, className = 'h-9' }: { active: number; className?: string }) {
  return (
    <svg data-part="layer-mark" aria-hidden viewBox="0 0 64 62" className={className} strokeWidth="3" strokeLinejoin="round">
      {[2, 1, 0].map((layer) => (
        <path
          key={layer}
          d={`M32 ${3 + layer * 15}l28 13-28 13L4 ${16 + layer * 15}z`}
          className={
            layer === active || active === 3
              ? 'fill-accent stroke-accent'
              : 'fill-surface stroke-soft'
          }
        />
      ))}
    </svg>
  )
}
