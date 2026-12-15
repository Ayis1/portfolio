import { useId, useRef, useState, type InputHTMLAttributes } from 'react'
import { Icon, type IconName } from '../Icon/Icon'
import { IconButton } from '../IconButton/IconButton'

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> & {
  label: string
  value: string
  onChange: (value: string) => void
  /** Keeps the label for screen readers only. */
  hideLabel?: boolean
  icon?: IconName
  hint?: string
  /** Replaces the hint, and marks the field as invalid. */
  error?: string
  /** Shows how much of maxLength is used. */
  counter?: boolean
}

/** Every text input on the site. Passwords can be shown, everything else can be cleared. */
export function TextField({
  label,
  value,
  onChange,
  hideLabel,
  icon,
  hint,
  error,
  counter,
  type = 'text',
  maxLength,
  disabled,
  ...rest
}: Props) {
  const id = useId()
  const box = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const password = type === 'password'
  const note = error || hint
  const full = maxLength !== undefined && value.length >= maxLength

  return (
    <div data-part="field" className={`w-full ${disabled ? 'opacity-40' : ''}`}>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 'mb-2 block text-lg font-medium'}>
        {label}
      </label>
      <div
        ref={box}
        className={`flex h-12 items-center rounded-xl bg-surface inset-ring transition-shadow duration-150 has-[input:focus]:inset-ring-2 ${error ? 'inset-ring-bad' : 'inset-ring-line hover:inset-ring-soft has-[input:focus]:inset-ring-accent'} ${disabled ? 'pointer-events-none' : ''}`}
      >
        {icon && <Icon name={icon} className="ml-4 size-5 text-soft" />}
        <input
          id={id}
          type={password && visible ? 'text' : type}
          value={value}
          maxLength={maxLength}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={note ? `${id}-note` : undefined}
          onChange={(e) => onChange(e.target.value)}
          className={`h-full min-w-0 flex-1 rounded-xl bg-transparent text-lg text-ellipsis outline-none placeholder:text-soft ${icon ? 'pl-3' : 'pl-4'}`}
          {...rest}
        />
        {password ? (
          <IconButton
            size="small"
            icon={visible ? 'eyeOff' : 'eye'}
            label={visible ? 'Hide the password' : 'Show the password'}
            onClick={() => setVisible(!visible)}
            className="mx-1.5"
          />
        ) : (
          <IconButton
            size="small"
            icon="close"
            label={`Clear ${label.toLowerCase()}`}
            tabIndex={value ? 0 : -1}
            onClick={() => {
              onChange('')
              box.current?.querySelector('input')?.focus()
            }}
            className={`mx-1.5 ${value ? '' : 'pointer-events-none scale-75 opacity-0'}`}
          />
        )}
      </div>
      {/* Opens to the height of the note, so what is below slides instead of jumping */}
      <div
        className={`grid transition-[grid-template-rows] duration-200 ease-out ${note || counter ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
      >
        <div className="flex justify-between gap-4 overflow-hidden leading-snug">
          <p id={`${id}-note`} className={`pt-2 ${error ? 'text-bad' : 'text-soft'}`}>
            {note}
          </p>
          {counter && maxLength !== undefined && (
            <p className={`pt-2 tabular-nums ${full ? 'text-bad' : 'text-soft'}`}>
              <span className="sr-only">Characters used: </span>
              {value.length}/{maxLength}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
