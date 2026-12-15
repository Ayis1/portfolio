import type { ButtonHTMLAttributes, ReactElement, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router'
import { Icon, type IconName } from '../Icon/Icon'
import { Tooltip, type TooltipOptions } from '../Tooltip/Tooltip'
import { opensOver } from '../../../transitions'

const variants = {
  primary: 'bg-text text-canvas hover:-translate-y-0.5 hover:bg-accent hover:text-on-accent hover:shadow-lift',
  secondary: 'bg-surface inset-ring inset-ring-line hover:-translate-y-0.5 hover:inset-ring-text hover:shadow-lift',
  quiet: 'hover:bg-text/7',
  danger: 'bg-bad text-surface hover:-translate-y-0.5 hover:shadow-lift hover:brightness-110',
}
const sizes = {
  small: 'h-10 gap-1.5 rounded-xl px-4 text-base',
  medium: 'h-13 gap-2 rounded-2xl px-6 text-lg',
  large: 'h-16 gap-2.5 rounded-[1.25rem] px-8 text-xl',
}

export type ButtonVariant = keyof typeof variants
export type ButtonSize = keyof typeof sizes
export type ButtonStatus = 'idle' | 'loading' | 'done'

const buttonClass = (variant: ButtonVariant = 'primary', size: ButtonSize = 'medium') =>
  `group/act inline-flex items-center justify-center font-medium tracking-tight whitespace-nowrap transition duration-200 ease-out select-none active:translate-y-0 active:scale-[0.97] active:shadow-none active:duration-75 ${variants[variant]} ${sizes[size]}`

type Shared = {
  variant?: ButtonVariant
  size?: ButtonSize
  status?: ButtonStatus
  icon?: IconName
  fullWidth?: boolean
  /** Can't be used. A link that is disabled leads nowhere. */
  disabled?: boolean
  /** A few words that show when the pointer rests on it. */
  tooltip?: string | TooltipOptions
  children: ReactNode
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & Shared

type LinkButtonProps = Omit<LinkProps, 'children'> &
  Shared & {
    to: string
    /** An icon after the words, for where it leads. */
    iconAfter?: IconName
  }

const look = ({ variant, size, status = 'idle', fullWidth }: Shared, className: string) =>
  `${buttonClass(variant, size)} aria-disabled:pointer-events-none aria-disabled:opacity-40 ${status === 'idle' ? '' : 'pointer-events-none'} ${fullWidth ? 'w-full' : ''} ${className}`

/** What is inside a button or a button link: the words, or what it is busy with. */
function Inside({ status = 'idle', icon, iconAfter, children }: Shared & { iconAfter?: IconName }) {
  const layer = (shown: boolean) =>
    `col-start-1 row-start-1 transition duration-200 ${shown ? '' : 'scale-50 opacity-0'}`
  return (
    <>
      <span className="grid place-items-center">
        <span className={`flex items-center gap-[inherit] ${layer(status === 'idle')}`}>
          {icon && <Icon name={icon} className="mr-1.5 -ml-1 size-[1.25em]" />}
          {children}
          {iconAfter && <Icon name={iconAfter} className="-mr-1 ml-1.5 size-[1.15em]" />}
        </span>
        <span className={layer(status === 'loading')}>
          <Icon
            name="spinner"
            strokeWidth={3}
            className={`size-6 ${status === 'loading' ? 'animate-spin' : ''}`}
          />
        </span>
        <span className={layer(status === 'done')}>
          <Icon name="check" strokeWidth={3} className="size-6" />
        </span>
      </span>
      <span role="status" className="sr-only">
        {status === 'loading' ? 'Loading' : status === 'done' ? 'Done' : ''}
      </span>
    </>
  )
}

const withTooltip = (tooltip: Shared['tooltip'], block: boolean | undefined, element: ReactNode) => {
  if (!tooltip) return element
  const options = typeof tooltip === 'string' ? { text: tooltip } : tooltip
  return (
    <Tooltip {...options} block={block}>
      {element as ReactElement<{ 'aria-describedby'?: string }>}
    </Tooltip>
  )
}

/** Looks like a button, but takes you somewhere. Other sites open in a new tab. */
export function ButtonLink({
  to,
  variant,
  size,
  status = 'idle',
  icon,
  iconAfter,
  fullWidth,
  disabled,
  tooltip,
  className = '',
  children,
  ...rest
}: LinkButtonProps) {
  const shared = { variant, size, status, fullWidth, children }
  const inside = <Inside status={status} icon={icon} iconAfter={iconAfter}>{children}</Inside>
  // Without an address it leads nowhere, and says so to screen readers
  if (disabled)
    return withTooltip(
      tooltip,
      fullWidth,
      <a data-part="button" role="link" aria-disabled="true" className={look(shared, className)}>
        {inside}
      </a>,
    )
  const away = to.startsWith('http') && { target: '_blank', rel: 'noreferrer' }
  return withTooltip(
    tooltip,
    fullWidth,
    <Link
      data-part="button"
      to={to}
      viewTransition
      preventScrollReset={opensOver(to)}
      aria-busy={status === 'loading'}
      className={look(shared, className)}
      {...away}
      {...rest}
    >
      {inside}
    </Link>,
  )
}

/** Keeps its width in every status, so nothing around it jumps. */
export function Button({
  variant,
  size,
  status = 'idle',
  icon,
  fullWidth,
  disabled,
  tooltip,
  children,
  onClick,
  className = '',
  ...rest
}: Props) {
  return withTooltip(
    tooltip,
    fullWidth,
    <button
      data-part="button"
      type="button"
      disabled={disabled}
      aria-busy={status === 'loading'}
      onClick={status === 'idle' ? onClick : undefined}
      className={`disabled:pointer-events-none disabled:opacity-40 ${look({ variant, size, status, fullWidth, children }, className)}`}
      {...rest}
    >
      <Inside status={status} icon={icon}>
        {children}
      </Inside>
    </button>,
  )
}
