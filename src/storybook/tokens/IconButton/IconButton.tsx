import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Icon, type IconName } from '../Icon/Icon'
import { Tooltip, type TooltipOptions } from '../Tooltip/Tooltip'

const sizes = {
  small: { box: 'size-9', corners: 'rounded-lg' },
  medium: { box: 'size-11', corners: 'rounded-xl' },
  large: { box: 'size-13', corners: 'rounded-2xl' },
}
const variants = {
  plain: 'text-soft hover:bg-sunken hover:text-text',
  outlined: 'bg-surface inset-ring inset-ring-line hover:inset-ring-text hover:shadow-lift',
  /** See-through, for glass: it takes on whatever is behind it, like the glass does. */
  glass: 'bg-text/4 inset-ring inset-ring-text/12 hover:bg-text/9 hover:inset-ring-text/30',
  /** Floats over the page, so a shadow sets it apart instead of an outline. */
  floating: 'bg-surface shadow-lift hover:shadow-pop',
}

export type IconButtonSize = keyof typeof sizes
export type IconButtonVariant = keyof typeof variants

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  /** Read aloud by screen readers, and shown when the pointer rests on the button, unless it has a tooltip. */
  label: string
  /** Says more than the label, for a button whose purpose isn't obvious. */
  tooltip?: string | TooltipOptions
  size?: IconButtonSize
  variant?: IconButtonVariant
  round?: boolean
  /** Makes it a link. One to another site opens in a new tab. */
  href?: string
} & (
    | { icon: IconName; children?: never }
    /** A drawing of its own, for a button that needs more than an icon. */
    | { icon?: never; children: ReactNode }
  )

export function IconButton({
  icon,
  children,
  label,
  size = 'medium',
  variant = 'plain',
  round,
  tooltip,
  className = '',
  href,
  ...rest
}: Props) {
  const look = `group/act grid shrink-0 place-items-center transition duration-150 ease-out active:scale-90 active:shadow-none disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40 ${sizes[size].box} ${round ? 'rounded-full' : sizes[size].corners} ${variants[variant]} ${className}`
  const inside = icon ? <Icon name={icon} className={size === 'small' ? 'size-4.5' : 'size-5'} /> : children
  const away = href?.startsWith('http') && { target: '_blank', rel: 'noreferrer' }
  const button = href ? (
    // A disabled link has nowhere to go, so it keeps no address
    <a
      data-part="icon-button"
      href={rest.disabled ? undefined : href}
      role={rest.disabled ? 'link' : undefined}
      aria-disabled={rest.disabled || undefined}
      aria-label={label}
      title={tooltip ? undefined : label}
      className={look}
      onClick={rest.onClick as never}
      {...away}
    >
      {inside}
    </a>
  ) : (
    <button
      data-part="icon-button"
      type="button"
      aria-label={label}
      title={tooltip ? undefined : label}
      className={look}
      {...rest}
    >
      {inside}
    </button>
  )
  if (!tooltip) return button
  return <Tooltip {...(typeof tooltip === 'string' ? { text: tooltip } : tooltip)}>{button}</Tooltip>
}
