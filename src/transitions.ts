import { useLayoutEffect, useRef } from 'react'
import { matchPath, useLocation } from 'react-router'
import { projects } from './content'

/*
 * Two switches for how pages change. Set one to false and that part works the way it did before:
 * PAGE_SLIDES off gives the plain cross-fade between pages, PROJECT_MODALS off opens projects as
 * full pages again. See Pages.tsx and ProjectSheet.tsx.
 */
export const PAGE_SLIDES = true
export const PROJECT_MODALS = true

/** The pages in the order they sit side by side, the same as in the menu. */
export const order = ['/', '/projects', '/about']

/** Whether a link opens a project over the page instead of going to a page of its own. */
export const opensOver = (to?: string) =>
  PROJECT_MODALS && Boolean(to) && matchPath('/projects/:slug', to!) !== null

/** Whether a project is what the visitor is looking at. */
export const isProject = (path: string) => matchPath('/projects/:slug', path) !== null

/**
 * Where the visitor is. A project opened over a page leaves that page "behind" it, which is the
 * page the menu shows as current. A project opened from a link elsewhere has Projects behind it.
 */
export function useWhere() {
  const { pathname } = useLocation()
  const path = pathname.replace(/\/+$/, '') || '/'
  const slug = matchPath('/projects/:slug', path)?.params.slug
  const last = useRef('/projects')
  if (!slug) last.current = path
  return { path, slug, behind: slug && PROJECT_MODALS ? last.current : path }
}

let finish: (() => void) | null = null

/**
 * Says a project is closing, before the old picture is taken: its screenshot leaves together with
 * the rest of it, and the one on the page behind stays where it is. Going back can start the
 * router's own transition instead of the one here, and that one reads it too.
 */
export function markClosing() {
  const html = document.documentElement
  html.classList.add('sheet-closing')
  setTimeout(() => html.classList.remove('sheet-closing'), 1200)
}

/** Whether a project is closing right now. */
export const isClosing = () => document.documentElement.classList.contains('sheet-closing')

/** Closes the project, and lets it slide away before the page behind it is shown. */
export function closeSheet(go: () => void) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    go()
    return
  }
  markClosing()
  const transition = document.startViewTransition(
    () =>
      new Promise<void>((resolve) => {
        finish = resolve
        go()
        // Going back can take a moment. It never waits longer than this.
        setTimeout(resolve, 800)
      }),
  )
  // Being replaced by the router's transition is fine
  transition.ready.catch(() => {})
  transition.finished.catch(() => {})
}

/** Called once the project is gone, so the closing picture can be taken. */
export function sheetClosed() {
  finish?.()
  finish = null
}

/*
 * While the browser shows its picture of a change, a click lands on the page itself and is lost.
 * It cuts the change short instead, and goes on to whatever is under the pointer.
 */
document.addEventListener('click', (e) => {
  const change = (document as { activeViewTransition?: ViewTransition }).activeViewTransition
  if (!change || e.target !== document.documentElement) return
  const { clientX: x, clientY: y } = e
  change.skipTransition()
  change.finished.finally(() =>
    document.elementFromPoint(x, y)?.closest<HTMLElement>('a, button, input, label, [role=button]')?.click(),
  )
})

/*
 * A project's pictures, loaded and decoded before its sheet opens. Otherwise the sheet slides up
 * empty the first time, and the pictures pop in after it. They start loading as soon as a link to
 * the project is pointed at, so they are usually ready by the time it is clicked.
 */
const pictures = new Map<string, Promise<unknown>>()
const ready = new Set<string>()
const base = import.meta.env.BASE_URL.replace(/\/$/, '')

function projectOf(target: EventTarget | null) {
  const link = (target as Element | null)?.closest?.('a[href]')
  if (!(link instanceof HTMLAnchorElement) || link.origin !== location.origin) return null
  const path = link.pathname.startsWith(base) ? link.pathname.slice(base.length) || '/' : link.pathname
  if (!opensOver(path)) return null
  const slug = matchPath('/projects/:slug', path)!.params.slug!
  return projects.some((p) => p.slug === slug) ? { link, slug } : null
}

function load(slug: string) {
  if (!pictures.has(slug)) {
    const shots = projects.find((p) => p.slug === slug)!.shots
    const all = Promise.all(
      shots.map(({ src }) => {
        const picture = new Image()
        picture.src = src
        return picture.decode().catch(() => {})
      }),
    ).then(() => ready.add(slug))
    pictures.set(slug, all)
  }
  return pictures.get(slug)!
}

for (const name of ['pointerover', 'focusin', 'touchstart'] as const)
  document.addEventListener(name, (e) => {
    const found = projectOf(e.target)
    if (found) load(found.slug)
  }, { passive: true })

// Before the router sees the click: if the pictures aren't ready, wait a moment for them, then click again
document.addEventListener(
  'click',
  (e) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const found = projectOf(e.target)
    if (!found || ready.has(found.slug)) return
    e.preventDefault()
    const go = () => {
      ready.add(found.slug)
      if (found.link.isConnected) found.link.click()
    }
    Promise.race([load(found.slug), new Promise((resolve) => setTimeout(resolve, 500))]).then(go)
  },
  true,
)

/*
 * A card's picture can grow into the first picture of the project it opens. That picture only
 * takes part when a card hands one over: opened from a plain link, it is part of the sheet and
 * slides up with it, instead of waiting on its own where it ends up.
 */
let handover = 0
export function useHandOver(opening: boolean) {
  useLayoutEffect(() => {
    if (!opening) return
    const html = document.documentElement
    html.classList.add('shot-handover')
    clearTimeout(handover)
    handover = window.setTimeout(() => html.classList.remove('shot-handover'), 1200)
  }, [opening])
}
