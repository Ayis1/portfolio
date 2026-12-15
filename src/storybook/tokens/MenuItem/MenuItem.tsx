import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Icon, type IconName } from '../Icon/Icon'
import { Shortcut } from '../Shortcut/Shortcut'

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  children: ReactNode
  icon?: IconName
  /** Quiet text at the end, such as the current value. */
  detail?: string
  /** Keys to press instead, like "mod+F". See Shortcut. */
  shortcut?: string
  /** Ends with an arrow, for items that lead further in. */
  leadsOn?: boolean
  checked?: boolean
  danger?: boolean
  /** Set by lists that move the highlight themselves. Without it, the item reacts to hover. */
  active?: boolean
}

/** One row in a menu. Select, Submenu and Search menu are all made of these. */
export function MenuItem({
  children,
  icon,
  detail,
  shortcut,
  leadsOn,
  checked,
  danger,
  active,
  className = '',
  ...rest
}: Props) {
  const highlight =
    active === undefined ? 'hover:bg-sunken focus-visible:bg-sunken' : active ? 'bg-sunken' : ''
  return (
    <button
      data-part="item"
      type="button"
      className={`group/act flex h-11 w-full items-center gap-3 rounded-xl px-3 text-left transition-colors duration-100 select-none focus-visible:-outline-offset-3 active:bg-line disabled:pointer-events-none disabled:opacity-40 ${highlight} ${danger ? 'text-bad' : ''} ${className}`}
      {...rest}
    >
      {icon && (
        <Icon
          name={icon}
          className={`size-5 ${danger ? '' : 'text-soft group-hover/act:text-text'}`}
        />
      )}
      <span className="min-w-24 flex-1 truncate">{children}</span>
      {/* The label comes first, so a long detail gives way before it does */}
      {detail && <span className="max-w-1/2 truncate text-soft">{detail}</span>}
      {shortcut && <Shortcut keys={shortcut} />}
      {checked && <Icon name="check" strokeWidth={3} className="size-5 text-accent" />}
      {leadsOn && (
        <Icon name="next" className="-mr-1 size-5 text-soft" />
      )}
    </button>
  )
}
