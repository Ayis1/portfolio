import { useId } from 'react'

type Props = {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  /** Written after the number, such as "%". */
  unit?: string
  ticks?: boolean
  disabled?: boolean
}

const THUMB = 24

/** A native range input does the work. The track and thumb are drawn on top of it. */
export function Slider({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  unit = '',
  ticks,
  disabled,
}: Props) {
  const id = useId()
  const share = max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0
  // The middle of the thumb stops half a thumb short of each end
  const at = (part: number) => `calc(${THUMB / 2}px + ${part} * (100% - ${THUMB}px))`
  const steps = Math.round((max - min) / step)

  return (
    <div data-part="slider" className={`w-full ${disabled ? 'opacity-40' : ''}`}>
      <div className="flex items-baseline justify-between gap-4 text-lg">
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        <output htmlFor={id} className="text-soft tabular-nums">
          {value.toLocaleString('en-GB')}
          {unit}
        </output>
      </div>
      <div className="group relative mt-1 h-9">
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          aria-valuetext={`${value}${unit}`}
          onChange={(e) => onChange(Number(e.target.value))}
          className="peer absolute inset-0 size-full appearance-none opacity-0 disabled:cursor-not-allowed [&::-moz-range-thumb]:size-6 [&::-webkit-slider-thumb]:size-6 [&::-webkit-slider-thumb]:appearance-none"
        />
        <span className="pointer-events-none absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 overflow-hidden rounded-full bg-line transition-[height] duration-200 group-hover:h-3 peer-disabled:h-2">
          <span className="block h-full rounded-full bg-accent" style={{ width: at(share) }} />
        </span>
        {ticks &&
          steps <= 20 &&
          Array.from({ length: steps + 1 }, (_, i) => (
            <span
              key={i}
              style={{ left: at(i / steps) }}
              className={`pointer-events-none absolute top-1/2 size-1 -translate-1/2 rounded-full ${i / steps <= share ? 'bg-on-accent' : 'bg-soft'}`}
            />
          ))}
        <span
          style={{ left: at(share) }}
          className="pointer-events-none absolute top-1/2 size-6 -translate-1/2 rounded-full border-[6px] border-accent bg-surface outline-offset-3 outline-accent transition-[border-width,scale,box-shadow] duration-200 ease-out group-hover:scale-115 group-hover:shadow-lift peer-focus-visible:outline-3 peer-active:scale-125 peer-active:border-[4px] peer-disabled:scale-100 peer-disabled:shadow-none"
        />
      </div>
    </div>
  )
}
