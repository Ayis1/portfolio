import { useEffect, useId, useRef, useState, type KeyboardEvent, type ToggleEvent } from 'react'
import { Icon } from '../Icon/Icon'
import { MenuItem } from '../MenuItem/MenuItem'

const sizes = {
  small: 'h-10 rounded-xl pr-2.5 pl-3.5',
  medium: 'h-12 rounded-xl pr-3 pl-4 text-lg',
}

type Props = {
  label: string
  options: readonly string[]
  value: string
  onChange: (value: string) => void
  size?: keyof typeof sizes
  /** Puts the label on the same line as the field. */
  inline?: boolean
  disabled?: boolean
}

/** The list opens in the browser's top layer, so nothing around it can cut it off. */
export function Select({
  label,
  options,
  value,
  onChange,
  size = 'medium',
  inline,
  disabled,
}: Props) {
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)

  const onBeforeToggle = (e: ToggleEvent<HTMLDivElement>) => {
    if (e.newState !== 'open' || !trigger.current || !list.current) return
    setActive(Math.max(0, options.indexOf(value)))
    const { left, right, top, bottom, width } = trigger.current.getBoundingClientRect()
    const height = options.length * 44 + 14
    const above = bottom + height + 12 > innerHeight && top > height + 12
    const box = Math.max(width, 168)
    Object.assign(list.current.style, {
      width: `${box}px`,
      // Lined up with the right edge when there is no room to the right
      left: `${left + box > innerWidth - 8 ? right - box : left}px`,
      top: `${above ? top - height - 6 : bottom + 6}px`,
    })
  }

  // The list is placed on the screen, not in the page, so scrolling would leave it behind
  useEffect(() => {
    if (!open) return
    const close = () => list.current?.hidePopover()
    addEventListener('scroll', close, { passive: true })
    addEventListener('resize', close)
    return () => {
      removeEventListener('scroll', close)
      removeEventListener('resize', close)
    }
  }, [open])

  const choose = (option: string) => {
    onChange(option)
    list.current?.hidePopover()
  }

  const onKeyDown = (e: KeyboardEvent) => {
    const last = options.length - 1
    if (!open) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
      list.current?.showPopover()
    } else if (e.key === 'ArrowDown') setActive(Math.min(last, active + 1))
    else if (e.key === 'ArrowUp') setActive(Math.max(0, active - 1))
    else if (e.key === 'Home') setActive(0)
    else if (e.key === 'End') setActive(last)
    else if (e.key === 'Enter' || e.key === ' ') choose(options[active])
    else {
      if (e.key === 'Tab') list.current?.hidePopover()
      return
    }
    e.preventDefault()
  }

  return (
    <div
      data-part="select"
      className={`${inline ? 'flex items-center justify-between gap-6' : 'w-full'} ${disabled ? 'opacity-40' : ''}`}
    >
      <span id={`${id}-label`} className="text-lg font-medium">
        {label}
      </span>
      <button
        ref={trigger}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={`${id}-label ${id}-value`}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        popoverTarget={`${id}-list`}
        disabled={disabled}
        onKeyDown={onKeyDown}
        className={`group flex items-center justify-between gap-2 bg-surface inset-ring transition-shadow duration-150 disabled:pointer-events-none ${open ? 'inset-ring-2 inset-ring-accent' : 'inset-ring-line hover:shadow-lift hover:inset-ring-soft'} ${inline ? 'min-w-32' : 'mt-2 w-full'} ${sizes[size]}`}
      >
        <span id={`${id}-value`} className="truncate">
          {value}
        </span>
        <Icon
          name="down"
          className={`size-5 text-soft transition-transform duration-200 ${open ? 'rotate-180' : 'group-hover:translate-y-0.5'}`}
        />
      </button>
      <div
        ref={list}
        id={`${id}-list`}
        popover="auto"
        role="listbox"
        aria-labelledby={`${id}-label`}
        onBeforeToggle={onBeforeToggle}
        onToggle={(e) => setOpen(e.newState === 'open')}
        className="fixed inset-auto m-0 rounded-2xl border border-line bg-surface p-1.5 text-text shadow-pop transition-[opacity,translate] duration-150 ease-out starting:-translate-y-1 starting:opacity-0"
      >
        {options.map((option, i) => (
          <MenuItem
            key={option}
            id={`${id}-${i}`}
            role="option"
            tabIndex={-1}
            aria-selected={option === value}
            checked={option === value}
            active={i === active}
            onPointerMove={() => setActive(i)}
            // Keep focus on the field
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => choose(option)}
          >
            {option}
          </MenuItem>
        ))}
      </div>
    </div>
  )
}
