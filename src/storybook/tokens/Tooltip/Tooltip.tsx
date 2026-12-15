import { cloneElement, useId, type CSSProperties, type ReactElement } from 'react'

const sides = {
  top: 'bottom-full mb-2.5 origin-bottom',
  bottom: 'top-full mt-2.5 origin-top',
}
const aligns = { start: 'left-0', center: 'left-1/2 -translate-x-1/2', end: 'right-0' }

export type TooltipOptions = {
  text: string
  side?: keyof typeof sides
  /** Which edge of the button it lines up with. "end" keeps it on screen near the right edge. */
  align?: keyof typeof aligns
  /** Milliseconds the pointer has to rest before it shows. */
  delay?: number
}

type Props = TooltipOptions & {
  children: ReactElement<{ 'aria-describedby'?: string }>
  /** Takes the full width, for a button that does. */
  block?: boolean
  /** Shows it without waiting for the pointer, to show it off. */
  open?: boolean
}

/** A few words about what something does. Shows after a short wait, so it never flickers past. */
export function Tooltip({ text, side = 'top', align = 'center', delay = 400, block, open, children }: Props) {
  const id = useId()
  return (
    <span className={`group/tip relative ${block ? 'flex w-full' : 'inline-flex'}`}>
      {cloneElement(children, { 'aria-describedby': id })}
      <span
        data-part="tooltip"
        id={id}
        role="tooltip"
        style={{ '--tip-delay': `${delay}ms` } as CSSProperties}
        className={`pointer-events-none absolute z-50 w-max max-w-64 rounded-xl bg-text px-3 py-2 text-left text-sm leading-snug font-medium tracking-normal text-pretty whitespace-normal text-canvas shadow-pop transition-[opacity,scale,translate] duration-150 ease-out group-hover/tip:translate-y-0 group-hover/tip:scale-100 group-hover/tip:opacity-100 group-hover/tip:delay-(--tip-delay) group-has-[:focus-visible]/tip:translate-y-0 group-has-[:focus-visible]/tip:scale-100 group-has-[:focus-visible]/tip:opacity-100 ${open ? '' : `scale-95 opacity-0 ${side === 'top' ? 'translate-y-1' : '-translate-y-1'}`} ${sides[side]} ${aligns[align]}`}
      >
        {text}
      </span>
    </span>
  )
}
