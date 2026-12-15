import { useSyncExternalStore } from 'react'

/* Whether the parts from the storybook are pointed out on the page. Starts over on every visit. */

let shown = false
const listeners = new Set<() => void>()

const subscribe = (notify: () => void) => {
  listeners.add(notify)
  return () => listeners.delete(notify)
}

export const useTokenView = () => useSyncExternalStore(subscribe, () => shown)

export function showTokens(show: boolean) {
  shown = show
  listeners.forEach((notify) => notify())
}
