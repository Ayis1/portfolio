import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { useNavigate } from 'react-router'
import { Button, type ButtonSize, type ButtonVariant } from '../storybook/tokens/Button/Button'
import { IconButton } from '../storybook/tokens/IconButton/IconButton'
import { showTokens, useTokenView } from '../tokenView'

/** Turns the outlines below on and off. */
export function ShowTokens({ variant, size }: { variant?: ButtonVariant; size?: ButtonSize }) {
  const shown = useTokenView()
  return (
    <Button
      variant={variant}
      size={size}
      icon={shown ? 'eyeOff' : 'eye'}
      onClick={() => showTokens(!shown)}
    >
      {shown ? 'Hide the tokens' : 'Show the tokens'}
    </Button>
  )
}

/** The same, as a round icon for the header. */
export function TokenSwitch() {
  const shown = useTokenView()
  return (
    <IconButton
      variant="glass"
      round
      icon={shown ? 'eyeOff' : 'eye'}
      label={shown ? 'Hide the tokens' : 'Show the tokens on this page'}
      tooltip={{
        text: shown
          ? 'Hide the outlines again'
          : 'Outline every part of this page that comes from my storybook',
        side: 'bottom',
        align: 'end',
        delay: 0,
      }}
      onClick={() => showTokens(!shown)}
    />
  )
}

/** Story names, for the labels. They come with the storybook, so they load the first time the tokens are shown. */
let names: Map<string, string> | null = null
const loadNames = () =>
  import('../storybook/stories').then(({ stories }) => {
    names = new Map(stories.map(({ id, name }) => [id, name]))
  })

export function TokenView() {
  const shown = useTokenView()
  const [ready, setReady] = useState(names !== null)
  useEffect(() => {
    if (shown && !ready) loadNames().then(() => setReady(true))
  }, [shown, ready])
  return shown && ready ? <Outlines /> : null
}
const GAP = 4
const LABEL_HEIGHT = 22

type Mark = { box: HTMLElement; label: HTMLElement; width: number }

/**
 * Finds everything on the page that comes from the storybook, and outlines it with its name.
 * Each token and component carries a data-part with the id of its story, so nothing is listed by hand.
 */
function Outlines() {
  const [count, setCount] = useState(0)
  const page = useRef<HTMLDivElement>(null)
  // The header floats above the page, so what belongs to it needs a layer above it too
  const above = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    const marks = new Map<Element, Mark>()
    let next = 0

    const draw = () => {
      next = requestAnimationFrame(draw)
      // Read everything first, then write, so the browser only works out the layout once
      const found = partsOnPage().map((part) => ({ part, area: part.getBoundingClientRect() }))
      const sheet = document.querySelector('[data-sheet]')?.getBoundingClientRect()
      setCount(found.length)

      const seen = new Set<Element>()
      const taken: { x: number; y: number; width: number }[] = []
      for (const { part, area } of found) {
        if (area.bottom < -30 || area.top > innerHeight + 30) continue
        // Scrolled out of the open project, under the header
        const inSheet = sheet && part.closest('[data-sheet]')
        if (inSheet && (area.bottom < sheet.top || area.top > sheet.bottom)) continue
        seen.add(part)
        // Over the project, which is above the page and its outlines
        const inHeader = part.closest('[data-header], [data-sheet]') !== null
        let mark = marks.get(part)
        if (!mark) {
          mark = createMark(part, inHeader)
          ;(inHeader ? above : page).current?.append(mark.box)
          mark.width = mark.label.offsetWidth
          marks.set(part, mark)
        }
        const x = area.left - GAP
        const y = area.top - GAP
        mark.box.style.transform = `translate(${x}px, ${y}px)`
        mark.box.style.width = `${area.width + GAP * 2}px`
        mark.box.style.height = `${area.height + GAP * 2}px`

        // A name only shows where it doesn't cover another one
        // Inside a component, the outline is enough. Its name would cover what the part says.
        const named = !part.parentElement?.closest('[data-part]:not([data-part=card])')
        const spot = {
          x: Math.max(2, Math.min(x, innerWidth - mark.width - 2)),
          y: inHeader ? area.bottom + GAP : y - LABEL_HEIGHT,
          width: mark.width,
        }
        const free = named && taken.every(
          (t) =>
            spot.x > t.x + t.width + 2 ||
            spot.x + spot.width + 2 < t.x ||
            Math.abs(spot.y - t.y) > LABEL_HEIGHT,
        )
        if (free) taken.push(spot)
        mark.label.style.left = `${spot.x - x}px`
        mark.label.style.visibility = free ? '' : 'hidden'
      }
      for (const [part, { box }] of marks) {
        if (seen.has(part)) continue
        box.remove()
        marks.delete(part)
      }
    }
    draw()

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented) showTokens(false)
    }
    addEventListener('keydown', onKeyDown)
    return () => {
      cancelAnimationFrame(next)
      removeEventListener('keydown', onKeyDown)
      marks.forEach(({ box }) => box.remove())
    }
  }, [])

  const open = (e: MouseEvent) => {
    const id = (e.target as HTMLElement).dataset.story
    if (id) navigate(`/projects?component=${id}#storybook`, { viewTransition: true })
  }

  return (
    <div data-token-view>
      {/* For the eye only. The stories themselves are within reach of everyone in the storybook. */}
      <div ref={page} aria-hidden onClick={open} className="pointer-events-none fixed inset-0 z-35 overflow-hidden" />
      <div ref={above} aria-hidden onClick={open} className="pointer-events-none fixed inset-0 z-45 overflow-hidden" />
      <div className="fixed bottom-4 z-46 flex h-14 items-center gap-4 rounded-full bg-text pr-2 pl-6 text-canvas shadow-pop transition-[opacity,translate] duration-300 ease-out max-sm:right-20 max-sm:left-4 max-sm:justify-between sm:left-1/2 sm:-translate-x-1/2 md:bottom-7 starting:translate-y-6 starting:opacity-0">
        <p className="truncate">
          <strong className="font-semibold tabular-nums">{count}</strong>
          <span className="sm:hidden"> storybook parts</span>
          <span className="max-sm:hidden"> parts on this page come from my storybook</span>
        </p>
        <button
          type="button"
          onClick={() => showTokens(false)}
          className="h-10 shrink-0 rounded-full bg-canvas/15 px-4 font-medium transition duration-150 hover:bg-accent hover:text-on-accent focus-visible:outline-canvas active:scale-95"
        >
          Hide
        </button>
      </div>
    </div>
  )
}

function partsOnPage() {
  const open = document.querySelector('[data-sheet]') !== null
  return [...document.querySelectorAll<HTMLElement>('[data-part]')].filter((part) => {
    // An icon inside a button is part of the button
    const inside = part.parentElement?.closest('[data-part]:not([data-part=card])')
    if (part.dataset.part === 'icon' && inside) return false
    if (part.offsetHeight === 0 || part.closest('[data-token-skip], [inert]')) return false
    // With a project open, only what is on top counts
    if (open && !part.closest('[data-sheet], [data-header]')) return false
    return part.checkVisibility({ opacityProperty: true, visibilityProperty: true })
  })
}

function createMark(part: HTMLElement, below: boolean): Mark {
  const id = part.dataset.part ?? ''
  const box = document.createElement('div')
  box.className =
    'absolute top-0 left-0 border-[1.5px] border-dashed border-accent transition-opacity duration-300 starting:opacity-0'
  const corners = getComputedStyle(part).borderRadius
  box.style.borderRadius = corners === '0px' ? '6px' : corners
  const label = document.createElement('button')
  label.type = 'button'
  label.tabIndex = -1
  label.dataset.story = id
  label.textContent = names?.get(id) ?? id
  label.className = `pointer-events-auto absolute ${below ? 'top-full' : 'bottom-full'} h-5.5 rounded-md bg-accent px-1.5 text-xs font-medium whitespace-nowrap text-on-accent transition-[scale] duration-150 hover:scale-110 ${below ? 'origin-top-left' : 'origin-bottom-left'}`
  box.append(label)
  return { box, label, width: 0 }
}
