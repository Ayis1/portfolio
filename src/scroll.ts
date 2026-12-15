import { useSyncExternalStore } from 'react'

const subscribe = (notify: () => void) => {
  addEventListener('scroll', notify, { passive: true })
  return () => removeEventListener('scroll', notify)
}

/** Whether the page is scrolled further down than this many pixels. */
export const useScrolledPast = (pixels: number) =>
  useSyncExternalStore(subscribe, () => scrollY > pixels)
