import { useId, useState } from 'react'

const sizes = { small: 'size-7', medium: 'size-10', large: 'size-13' }
export type RatingSize = keyof typeof sizes

const words = ['Poor', 'Not great', 'Fine', 'Good', 'Excellent']
const wordFor = (score: number, max: number) => words[Math.ceil((score / max) * words.length) - 1]

type Props = {
  label: string
  value: number
  onChange?: (value: number) => void
  max?: number
  size?: RatingSize
  /** Says the score in words instead of numbers. */
  inWords?: boolean
  readOnly?: boolean
}

/** Radio buttons drawn as stars. Hovering previews a score, and picking the same one again clears it. */
export function Rating({
  label,
  value,
  onChange,
  max = 5,
  size = 'medium',
  inWords,
  readOnly,
}: Props) {
  const id = useId()
  const [preview, setPreview] = useState(0)
  const shown = preview || value

  return (
    <fieldset data-part="rating" disabled={readOnly} className="text-center" onPointerLeave={() => setPreview(0)}>
      <legend className="mx-auto text-lg font-medium">{label}</legend>
      <div className="mt-2 inline-flex flex-wrap justify-center">
        {Array.from({ length: max }, (_, i) => i + 1).map((score) => {
          const on = score <= shown
          return (
            <label
              key={score}
              onPointerEnter={(e) => !readOnly && e.pointerType === 'mouse' && setPreview(score)}
              className={`relative rounded-xl p-1 has-focus-visible:outline-3 has-focus-visible:outline-accent ${readOnly ? '' : 'cursor-pointer'}`}
            >
              <input
                type="radio"
                name={id}
                checked={score === value}
                onChange={() => onChange?.(score)}
                // Arrow keys also fire a click, but then the value has not caught up yet
                onClick={() => {
                  if (score === value) {
                    onChange?.(0)
                    setPreview(0)
                  }
                }}
                aria-label={`${score} out of ${max}, ${wordFor(score, max).toLowerCase()}`}
                className="absolute inset-0 cursor-[inherit] opacity-0"
              />
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                // Colour says what the score would be. Only the star under the pointer moves.
                className={`pointer-events-none transition-[fill,stroke,scale] duration-150 ease-out ${sizes[size]} ${on ? 'fill-accent stroke-accent' : 'fill-accent/0 stroke-soft'} ${score === preview ? 'scale-112' : ''}`}
              >
                <path
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                  d="m12 3 2.750 5.900 6.250.8-4.600 4.400 1.200 6.400-5.600-3.100-5.600 3.100 1.200-6.400L3 9.700l6.250-.8z"
                />
              </svg>
            </label>
          )
        })}
      </div>
      <p className="mt-1.5 min-h-6 text-soft">
        {!shown ? 'No rating yet' : inWords ? wordFor(shown, max) : `${shown} out of ${max}`}
      </p>
    </fieldset>
  )
}
