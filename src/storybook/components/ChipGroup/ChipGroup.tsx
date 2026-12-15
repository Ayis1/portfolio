import { useId } from 'react'
import { Chip } from '../../tokens/Chip/Chip'

type Props = {
  /** Read aloud by screen readers. */
  label: string
  options: readonly string[]
  /** Leave it out when none of them fits. */
  value?: string
  onChange: (value: string) => void
  /** Keeps them on one line that scrolls, instead of starting a new line. */
  oneLine?: boolean
  className?: string
}

/** A few choices, all in sight. The dark shape glides to the one that is picked. */
export function ChipGroup({ label, options, value, onChange, oneLine, className = '' }: Props) {
  const marker = useId()
  return (
    <div
      data-part="chips"
      role="group"
      aria-label={label}
      className={`isolate flex gap-2 ${oneLine ? 'overflow-x-auto' : 'flex-wrap'} ${className}`}
    >
      {options.map((option) => (
        <Chip
          key={option}
          marker={marker}
          selected={option === value}
          onClick={() => onChange(option)}
        >
          {option}
        </Chip>
      ))}
    </div>
  )
}
