const tones = { accent: 'bg-accent', bad: 'bg-bad' }
const sizes = { small: 'h-1.5', medium: 'h-2.5' }

type Props = {
  label: string
  /** From 0 to 100. */
  value: number
  tone?: keyof typeof tones
  size?: keyof typeof sizes
}

export function ProgressBar({ label, value, tone = 'accent', size = 'small' }: Props) {
  const share = Math.round(Math.min(100, Math.max(0, value)))
  return (
    <div
      data-part="progress"
      role="progressbar"
      aria-label={label}
      aria-valuenow={share}
      className={`w-full overflow-hidden rounded-full bg-sunken ${sizes[size]}`}
    >
      <div
        className={`h-full rounded-full transition-[width,background-color] duration-300 ease-out ${tones[tone]}`}
        style={{ width: `${share}%` }}
      />
    </div>
  )
}
