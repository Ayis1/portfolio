import { animate, useReducedMotion } from 'motion/react'
import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { Link, NavLink } from 'react-router'
import { Icon, type IconName } from '../Icon/Icon'

const look =
  'relative isolate flex h-11 items-center gap-2 rounded-full px-2.5 whitespace-nowrap select-none transition-colors duration-200 not-aria-[current=page]:hover:bg-text/5 max-sm:gap-1.5 max-sm:text-sm sm:px-4'

type Props = {
  icon: IconName
  children: ReactNode
  /** The page it leads to. It knows by itself when that page is open. */
  to?: string
  /** Whether it is the page you are on. A link works it out by itself when this is left out. */
  current?: boolean
  onClick?: () => void
  /** Items that share it let the mark glide from one to the next. */
  markId?: string
}

/** One item in a menu bar. A soft mark sits under the page you are on. */
export function NavItem({ icon, children, to, current, onClick, markId = 'nav-mark' }: Props) {
  const inside = (on: boolean) => (
    <>
      {on && <Mark id={markId} />}
      <Icon name={icon} className="size-4.5 max-[22rem]:hidden sm:size-5" />
      {children}
    </>
  )
  if (to && current !== undefined)
    return (
      <Link data-part="nav-item" to={to} viewTransition aria-current={current ? 'page' : undefined} className={look}>
        {inside(current)}
      </Link>
    )
  if (to)
    return (
      <NavLink data-part="nav-item" to={to} viewTransition className={look}>
        {({ isActive }) => inside(isActive)}
      </NavLink>
    )
  return (
    <button
      data-part="nav-item"
      type="button"
      aria-current={current ? 'page' : undefined}
      onClick={onClick}
      className={look}
    >
      {inside(Boolean(current))}
    </button>
  )
}

/** The item that had the mark last, for each group. */
const holders = new Map<string, HTMLElement>()

/**
 * Glides over from the item that had it before. Both items are measured against the bar they sit
 * in, so it takes the same short path however far the page has scrolled.
 */
function Mark({ id }: { id: string }) {
  const mark = useRef<HTMLSpanElement>(null)
  const calm = useReducedMotion()
  // Read once, so it still glides when React runs the effect twice in development
  const from = useRef<HTMLElement | null | undefined>(undefined)
  useLayoutEffect(() => {
    const item = mark.current!.parentElement!
    if (from.current === undefined) from.current = holders.get(id) ?? null
    holders.set(id, item)
    const before = from.current
    const element = mark.current!
    // Gone without another one taking over, like on a page that isn't in the menu: the next one
    // comes in fresh instead of gliding over from it
    const forget = () =>
      queueMicrotask(() => {
        if (!element.isConnected && holders.get(id) === item) holders.delete(id)
      })
    if (calm) return forget
    if (!before || before === item || !before.isConnected) {
      const fade = animate(element, { opacity: [0, 1], scale: [0.92, 1] }, { duration: 0.25, ease: 'easeOut' })
      return () => {
        fade.stop()
        forget()
      }
    }
    const glide = animate(
      mark.current!,
      {
        x: [before.offsetLeft - item.offsetLeft, 0],
        width: [before.offsetWidth, item.offsetWidth],
      },
      { type: 'spring', stiffness: 380, damping: 34 },
    )
    // Back to the item's own width, so it keeps fitting if the item changes size later
    glide.then(() => mark.current?.style.removeProperty('width'))
    return () => {
      glide.stop()
      forget()
    }
  }, [id, calm])
  return <span ref={mark} aria-hidden className="absolute inset-y-0 left-0 -z-10 w-full rounded-full bg-text/8" />
}
