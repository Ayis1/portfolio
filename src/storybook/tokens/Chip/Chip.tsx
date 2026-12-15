import type { ButtonHTMLAttributes } from 'react'
import { Marker } from '../../Marker'

const sizes = { small: 'h-8 px-3', medium: 'h-10 px-4' }

export type ChipSize = keyof typeof sizes

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Leave it out when the chip only leads somewhere. */
  selected?: boolean
  size?: ChipSize
  /** Chips that share a marker let it glide from one to the next. See ChipGroup. */
  marker?: string
}

export function Chip({
  selected,
  size = 'medium',
  marker,
  className = '',
  children,
  ...rest
}: Props) {
  const look = selected
    ? `border-transparent text-canvas delay-75 ${marker ? '' : 'bg-text'}`
    : 'border-line hover:-translate-y-0.5 hover:border-soft hover:bg-raised hover:shadow-lift active:translate-y-0 active:shadow-none'
  return (
    <button
      data-part="chip"
      type="button"
      aria-pressed={selected}
      className={`relative shrink-0 rounded-full border whitespace-nowrap transition duration-150 ease-out disabled:pointer-events-none disabled:opacity-40 ${sizes[size]} ${look} ${className}`}
      {...rest}
    >
      {selected && marker && <Marker id={marker} radius={999} />}
      {children}
    </button>
  )
}
