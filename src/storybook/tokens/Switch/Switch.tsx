import { useId } from 'react'

const sizes = {
  small: {
    track: 'h-7 w-12',
    knob: 'size-5 group-active:w-6.5 peer-checked:translate-x-5 group-hover:translate-x-0.5 group-hover:peer-checked:translate-x-4.5 group-active:peer-checked:translate-x-3.5',
  },
  medium: {
    track: 'h-9 w-16',
    knob: 'size-7 group-active:w-9 peer-checked:translate-x-7 group-hover:translate-x-0.5 group-hover:peer-checked:translate-x-6.5 group-active:peer-checked:translate-x-5',
  },
}

type Props = {
  label: string
  description?: string
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
  size?: keyof typeof sizes
  /** Which side of the text the switch sits on. */
  side?: 'left' | 'right'
}

/** The whole row reacts: the knob leans towards where it would go next. */
export function Switch({
  label,
  description,
  checked,
  onChange,
  disabled,
  size = 'medium',
  side = 'right',
}: Props) {
  const id = useId()
  const { track, knob } = sizes[size]
  return (
    <label
      data-part="switch"
      className={`flex w-full items-center ${size === 'small' ? 'gap-3' : 'gap-5'} ${side === 'left' ? 'flex-row-reverse justify-end' : 'justify-between'} ${disabled ? 'pointer-events-none opacity-40' : 'group cursor-pointer'}`}
    >
      <span className="min-w-0">
        <span className="block text-lg leading-tight font-medium">{label}</span>
        {description && (
          <span id={id} className="mt-1 block leading-snug text-soft">
            {description}
          </span>
        )}
      </span>
      <span className={`relative shrink-0 ${track}`}>
        <input
          type="checkbox"
          role="switch"
          checked={checked}
          disabled={disabled}
          aria-describedby={description ? id : undefined}
          onChange={(e) => onChange(e.target.checked)}
          className="peer absolute inset-0 size-full cursor-[inherit] appearance-none rounded-full bg-soft transition-colors duration-200 group-hover:bg-text checked:bg-accent group-hover:checked:bg-accent"
        />
        <span
          className={`pointer-events-none absolute top-1 left-1 rounded-full bg-surface shadow-[0_1px_3px_rgb(0_0_0/0.3)] transition-all duration-250 ease-out ${knob}`}
        />
      </span>
    </label>
  )
}
