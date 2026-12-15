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
 * One change of page at a time. A click that would start another while one is still going, on a
 * link to a page here or on the page itself while the browser shows its picture, waits for the
 * change to finish, and then goes ahead. Only the last such click does: clicking fast between pages
 * ends where the last click was, without the changes getting tangled up in each other.
 */
const active = () => (document as { activeViewTransition?: ViewTransition }).activeViewTransition
/** A new theme opening in a circle is no change of page, so it never holds a click up. */
const theming = () => document.documentElement.classList.contains('theme-change')
const changing = () => (Boolean(active()) && !theming()) || 'slide' in document.documentElement.dataset

let waiting: { x: number; y: number; target: HTMLElement | null } | null = null

function later() {
  if (changing()) return void requestAnimationFrame(later)
  // A moment for the new page to settle before the next change starts
  setTimeout(() => {
    if (changing()) return void requestAnimationFrame(later)
    const click = waiting
    waiting = null
    if (!click) return
    const target =
      click.target?.isConnected
        ? click.target
        : document.elementFromPoint(click.x, click.y)?.closest<HTMLElement>('a, button, [role=button]')
    target?.click()
  }, 80)
}

function isPageLink(target: EventTarget | null) {
  const link = (target as Element | null)?.closest?.('a[href]')
  return link instanceof HTMLAnchorElement && link.origin === location.origin && !link.target && !link.hasAttribute('download')
    ? link
    : null
}

document.addEventListener(
  'click',
  (e) => {
    // While a new theme opens, a click on the page cuts it short and goes on to what is under the
    // pointer at once, so the theme can be switched back and forth as fast as the visitor likes
    const change = active()
    if (change && theming() && !('slide' in document.documentElement.dataset) && e.target === document.documentElement) {
      const { clientX: x, clientY: y } = e
      change.skipTransition()
      change.finished.finally(() =>
        document.elementFromPoint(x, y)?.closest<HTMLElement>('a, button, input, label, [role=button]')?.click(),
      )
      return
    }
    if (!changing() || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const link = isPageLink(e.target)
    // While the browser shows its picture, a click lands on the page itself and would be lost
    const lost = e.target === document.documentElement
    if (!link && !lost) return
    e.preventDefault()
    e.stopImmediatePropagation()
    const first = !waiting
    waiting = { x: e.clientX, y: e.clientY, target: link }
    if (first) requestAnimationFrame(later)
  },
  true,
)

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
