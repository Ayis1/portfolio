import { motion, useInView, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import type { ElementType, ReactNode } from 'react'
import { Link, useLocation, useViewTransitionState } from 'react-router'
import { isClosing, isProject, opensOver, useHandOver } from '../../../transitions'
import { Icon } from '../../tokens/Icon/Icon'
import { Screenshot } from '../../tokens/Screenshot/Screenshot'

export type PreviewItem = {
  title: string
  label: string
  text: string
  image: string
  /** Where it leads. Without it, the entry is only for show. */
  to?: string
}

type Props = {
  items: PreviewItem[]
  /** A large picture of the open entry, where there is room for it. */
  screenshots?: boolean
  /** Moves through the entries by itself until someone reaches for it. */
  autoPlay?: boolean
}

/** Milliseconds on each project while it plays by itself. */
const TURN = 4500
/** How long nothing at all has to happen before it starts playing again. */
const QUIET = 45_000

/**
 * A list where one entry at a time opens up, beside a large picture of it that follows the
 * pointer or the keyboard. It looks at its own width: when it is narrow, every entry is open.
 */
export function PreviewList({ items, screenshots = true, autoPlay }: Props) {
  const [active, setActive] = useState(0)
  const [playing, setPlaying] = useState(Boolean(autoPlay))
  const box = useRef<HTMLDivElement>(null)
  const seen = useInView(box, { amount: 0.5 })
  const calm = useReducedMotion()
  const running = playing && seen && !calm

  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => {
      if (!document.hidden) setActive((a) => (a + 1) % items.length)
    }, TURN)
    return () => clearTimeout(timer)
  }, [running, active])

  // Any input anywhere counts, so it never starts playing under someone's hands
  useEffect(() => {
    if (playing || !autoPlay) return
    let timer = setTimeout(() => setPlaying(true), QUIET)
    const wait = () => {
      clearTimeout(timer)
      timer = setTimeout(() => setPlaying(true), QUIET)
    }
    const events = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'scroll', 'touchstart']
    events.forEach((name) => addEventListener(name, wait, { passive: true }))
    return () => {
      clearTimeout(timer)
      events.forEach((name) => removeEventListener(name, wait))
    }
  }, [playing, autoPlay])

  const stop = () => setPlaying(false)

  // Narrow, the open entry is the card in view: scroll to it when it changes by itself or a dot
  const list = useRef<HTMLUListElement>(null)
  useEffect(() => {
    const ul = list.current
    if (!ul || getComputedStyle(ul).overflowX === 'visible') return
    const card = ul.children[active] as HTMLElement | undefined
    if (card) ul.scrollTo({ left: card.offsetLeft, behavior: calm ? 'auto' : 'smooth' })
  }, [active, calm])

  // Where the row is right now, counted in cards: 1.5 is halfway between the second and the third.
  // The marker under the cards follows it frame by frame, so it shows what is on the screen.
  const at = useMotionValue(0)
  const markerAt = useTransform(at, (n) => `calc(${n} * (100% + 0.5rem))`)

  // ...and when someone swipes, the card that comes to rest is the open one
  const resting = useRef(0)
  const follow = () => {
    const row = list.current
    if (row) {
      // Where each card comes to rest. The last one can only go as far as the row scrolls.
      const room = row.scrollWidth - row.clientWidth
      const cards = [...row.children] as HTMLElement[]
      const stops = cards.map((card) => Math.min(card.offsetLeft - cards[0].offsetLeft, room))
      const next = stops.findIndex((stop) => stop > row.scrollLeft)
      if (next <= 0) at.set(next === 0 ? 0 : cards.length - 1)
      else at.set(next - 1 + (row.scrollLeft - stops[next - 1]) / (stops[next] - stops[next - 1]))
    }
    clearTimeout(resting.current)
    resting.current = window.setTimeout(() => {
      const ul = list.current
      if (!ul) return
      const cards = [...ul.children] as HTMLElement[]
      const atEnd = ul.scrollLeft >= ul.scrollWidth - ul.clientWidth - 2
      const nearest = atEnd
        ? cards.length - 1
        : cards.reduce(
            (best, card, i) =>
              Math.abs(card.offsetLeft - ul.scrollLeft) < Math.abs(cards[best].offsetLeft - ul.scrollLeft) ? i : best,
            0,
          )
      setActive(nearest)
    }, 120)
  }
  useEffect(() => () => clearTimeout(resting.current), [])
  const current = items[Math.min(active, items.length - 1)]
  // Something to compare with, for entries that lead nowhere
  // Only on the way out: once a project is open, this list may still be under it, and two
  // pictures can't share a name
  const { pathname } = useLocation()
  const opening =
    useViewTransitionState(current.to ?? '/#nowhere') && Boolean(current.to) && !isProject(pathname) && !isClosing()
  useHandOver(opening)

  return (
    <div data-part="preview-list" className="@container w-full">
      <div
        ref={box}
        onPointerEnter={stop}
        onFocus={stop}
        className={`grid gap-x-14 ${screenshots ? '@4xl:grid-cols-[1fr_1.5fr]' : ''}`}
      >
        {/* Narrow, it is a row of cards to swipe through. Wide, a list beside the picture. */}
        <ul
          ref={list}
          onScroll={follow}
          className={`relative flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain [scrollbar-width:none] @4xl:block @4xl:overflow-visible ${screenshots ? '@4xl:min-h-[24rem]' : ''}`}
        >
          {items.map((item, i) => (
            <Item
              key={item.title}
              item={item}
              screenshot={screenshots}
              open={i === active}
              timed={running && i === active}
              onOpen={() => setActive(i)}
            />
          ))}
        </ul>
        <div className="relative mt-5 flex gap-2 @4xl:hidden">
          {items.map((item, i) => (
            <button
              key={item.title}
              type="button"
              aria-label={`Show ${item.title}`}
              aria-current={i === active}
              onClick={() => setActive(i)}
              className="group/dot flex-1 py-3"
            >
              <span className="block h-1 rounded-full bg-line transition-colors group-hover/dot:bg-soft/40" />
            </button>
          ))}
          {/* One marker, a segment wide, where the row is. Playing by itself, it fills up until the next card. */}
          <motion.span
            aria-hidden
            style={{ x: markerAt, width: `calc((100% - ${items.length - 1} * 0.5rem) / ${items.length})` }}
            className={`pointer-events-none absolute top-3 left-0 h-1 overflow-hidden rounded-full ${running ? 'bg-accent/30' : 'bg-accent'}`}
          >
            {running && (
              <span
                key={active}
                style={{ animation: `fill ${TURN}ms linear` }}
                className="absolute inset-0 origin-left rounded-full bg-accent"
              />
            )}
          </motion.span>
        </div>
        {screenshots && (
          <Preview to={current.to} shot={opening ? 'shot' : undefined}>
            {items.map((item, i) => (
              <motion.div
                key={item.title}
                initial={false}
                animate={{ opacity: i === active ? 1 : 0, scale: i === active ? 1 : 1.04 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                className="absolute inset-0"
              >
                <Screenshot src={item.image} alt="" />
              </motion.div>
            ))}
          </Preview>
        )}
      </div>
    </div>
  )
}

type PreviewProps = { to?: string; shot?: string; children: ReactNode }

/** The list already leads to the same place, so the picture stays out of the tab order. */
function Preview({ to, shot, children }: PreviewProps) {
  const look =
    'relative hidden aspect-[2040/1080] self-start overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_30px_70px_-30px_rgb(0_0_0/0.35)] @4xl:block'
  if (!to) return <div aria-hidden className={look}>{children}</div>
  return (
    <Link
      to={to}
      viewTransition
      preventScrollReset={opensOver(to)}
      tabIndex={-1}
      aria-hidden
      style={{ viewTransitionName: shot }}
      className={look}
    >
      {children}
    </Link>
  )
}

type ItemProps = {
  item: PreviewItem
  screenshot: boolean
  open: boolean
  timed: boolean
  onOpen: () => void
}

function Item({ item, screenshot, open, timed, onOpen }: ItemProps) {
  const Tag: ElementType = item.to ? Link : 'button'
  const where = item.to
    ? { to: item.to, viewTransition: true, preventScrollReset: opensOver(item.to) }
    : { type: 'button' as const }
  return (
    <li className="relative w-[85%] shrink-0 snap-start @4xl:w-auto @4xl:border-t @4xl:border-line @4xl:last:border-b">
      {/* How long until the next one */}
      {timed && (
        <span
          aria-hidden
          style={{ animation: `fill ${TURN}ms linear` }}
          className="absolute -top-px left-0 hidden h-0.5 w-full origin-left bg-accent @4xl:block"
        />
      )}
      <Tag
        {...where}
        onPointerEnter={onOpen}
        onFocus={onOpen}
        className="block w-full text-left @4xl:py-7"
      >
        {screenshot && <Screenshot framed src={item.image} alt="" className="mb-5 @4xl:hidden" />}
        <span className="flex items-center justify-between gap-4">
          {/* The weight moves between the two, as Lexend is a variable font */}
          <h3
            className={`text-[clamp(1.6rem,2.5vw,2.35rem)] leading-tight tracking-tight transition-[color,font-weight] duration-400 ease-out font-semibold ${open ? '' : '@4xl:font-light @4xl:text-soft @4xl:hover:text-text'}`}
          >
            {item.title}
          </h3>
          {item.to && (
            <Icon
              name="next"
              className={`hidden size-7 text-accent transition-[opacity,translate] duration-400 @4xl:block ${open ? '' : '-translate-x-3 opacity-0'}`}
            />
          )}
        </span>
        {/* Animating the grid row lets the text open to its natural height */}
        <div
          className={`grid transition-[grid-template-rows,opacity] duration-400 ease-out ${open ? '@4xl:grid-rows-[1fr]' : '@4xl:grid-rows-[0fr] @4xl:opacity-0'}`}
        >
          <div className="overflow-hidden">
            <p className="pt-2 text-accent">{item.label}</p>
            <p className={`pt-2 text-lg leading-relaxed text-soft ${screenshot ? 'max-w-[44ch]' : 'max-w-[68ch]'}`}>{item.text}</p>
          </div>
        </div>
      </Tag>
    </li>
  )
}
