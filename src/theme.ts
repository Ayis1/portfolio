import { useSyncExternalStore } from 'react'
import { showToast } from './toast'

/* Theme and accent live as attributes on <html>. index.html sets them before the first paint. */

export type Theme = 'light' | 'dark'
export const accents = ['pink', 'green', 'blue', 'violet', 'orange'] as const
export type Accent = (typeof accents)[number]

const root = document.documentElement

const subscribe = (notify: () => void) => {
  const observer = new MutationObserver(notify)
  observer.observe(root, { attributeFilter: ['data-theme', 'data-accent'] })
  return () => observer.disconnect()
}
const readTheme = () => root.dataset.theme as Theme
const readAccent = () => root.dataset.accent as Accent

/** A change that has been asked for, but not drawn yet while the circle gets ready. */
let coming: Settings | null = null

export const useTheme = () => useSyncExternalStore(subscribe, readTheme)
export const useAccent = () => useSyncExternalStore(subscribe, readAccent)

/** Whether the visitor has ever chosen a theme, rather than following the system. */
export function hasPickedTheme() {
  try {
    return localStorage.getItem('theme') !== null
  } catch {
    return false
  }
}

function save(name: 'theme' | 'accent', value: string) {
  root.dataset[name] = value
  try {
    localStorage.setItem(name, value)
  } catch {
    // Storage can be blocked. The choice then lasts until the page is reloaded.
  }
}

/** Opens the new look in a circle from an element, where the browser can. */
function reveal(from: Element | null | undefined, change: () => void) {
  if (!from || !document.startViewTransition) return change()
  const { left, top, width, height } = from.getBoundingClientRect()
  root.style.setProperty('--reveal-x', `${left + width / 2}px`)
  root.style.setProperty('--reveal-y', `${top + height / 2}px`)
  root.classList.add('theme-change')
  document
    .startViewTransition(change)
    .finished.finally(() => root.classList.remove('theme-change'))
}

export type Settings = { theme: Theme; accent: Accent }

/** Changes what is different, and leaves the rest alone. */
export function apply(settings: Partial<Settings>, from?: Element | null) {
  const now = coming ?? { theme: readTheme(), accent: readAccent() }
  const { theme = now.theme, accent = now.accent } = settings
  if (theme === now.theme && accent === now.accent) return
  coming = { theme, accent }
  reveal(from, () => {
    coming = null
    if (theme !== readTheme()) save('theme', theme)
    if (accent !== readAccent()) {
      save('accent', accent)
      showToast({ key: 'accent', tone: 'success', message: `The accent is ${accent} now.`, duration: 3 })
    }
  })
}

export const toggleTheme = (from?: Element) =>
  apply({ theme: (coming?.theme ?? readTheme()) === 'dark' ? 'light' : 'dark' }, from)
