import type { ReactNode } from 'react'

const SIZE = 150
const THICKNESS = 14
// Draws a flat square as if it lies on a table, seen from above at an angle
const lyingFlat = 'matrix(0.866 0.5 -0.866 0.5 0 0)'

type Props = {
  /** The layer to show, from 0 at the top to 2 at the bottom. 3 shows them working as one. */
  active: number
  onPoint?: (layer: number) => void
  className?: string
}

/** Three layers lying on top of each other. The active one gets room around it, and colour. */
export function LayerDiagram({ active, onPoint, className = '' }: Props) {
  const together = active === 3
  /** The active layer gets room around it. All three close up when they work as one. */
  const heightOf = (layer: number) => {
    if (together) return 150 + layer * (THICKNESS + 4)
    const push = layer < active ? -18 : layer > active ? 18 : 0
    return 92 + layer * 78 + push
  }
  return (
    <svg
      data-part="layer-diagram"
      aria-hidden
      viewBox="-150 -4 300 360"
      className={`w-full max-w-[25rem] ${className}`}
    >
      {[2, 1, 0].map((layer) => (
        <Slab
          key={layer}
          y={heightOf(layer)}
          lit={together || layer === active}
          onPoint={() => onPoint?.(layer)}
        >
          {drawings[layer]}
        </Slab>
      ))}
    </svg>
  )
}

type SlabProps = { y: number; lit: boolean; onPoint: () => void; children: ReactNode }

function Slab({ y, lit, onPoint, children }: SlabProps) {
  const half = SIZE / 2
  const square = { x: -half, y: -half, width: SIZE, height: SIZE, rx: 22 }
  return (
    <g
      onPointerEnter={onPoint}
      style={{ transform: `translateY(${y}px)` }}
      className={`transition-[transform,color] duration-500 ease-[cubic-bezier(0.3,1.3,0.5,1)] ${lit ? 'text-on-accent' : 'text-soft'}`}
    >
      {/* The side is the same shape repeated downwards */}
      <g className={`transition-colors duration-300 ${lit ? 'fill-[color-mix(in_oklab,var(--accent),black_32%)]' : 'fill-line'}`}>
        {Array.from({ length: THICKNESS }, (_, i) => (
          <rect key={i} {...square} transform={`translate(0 ${THICKNESS - i}) ${lyingFlat}`} />
        ))}
      </g>
      <g transform={lyingFlat}>
        <rect
          {...square}
          strokeWidth="1.5"
          className={`transition-colors duration-300 ${lit ? 'fill-accent stroke-on-accent/50' : 'fill-surface stroke-line'}`}
        />
        <g fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
          {children}
        </g>
      </g>
    </g>
  )
}

/** A window, connected services and a table, each drawn on a flat square around 0,0. */
const drawings = [
  <>
    <rect x="-48" y="-42" width="96" height="84" rx="10" />
    <path d="M-48-20h96M-34-31h.01M-22-31h.01M-32 0h28M-32 14h18" />
    <rect x="10" y="-6" width="24" height="32" rx="5" />
  </>,
  <>
    <path d="M-30-28 0 4l32-30M0 4v34" />
    <circle cx="-36" cy="-34" r="10" />
    <circle cx="38" cy="-32" r="10" />
    <circle cx="0" cy="4" r="12" className="fill-current" />
    <circle cx="0" cy="44" r="10" />
  </>,
  <>
    <rect x="-48" y="-40" width="96" height="80" rx="10" />
    <path d="M-48-14h96M-48 13h96M-16-40v80" />
  </>,
]

