import { useSyncExternalStore } from 'react'
import type { Toast } from './storybook/components/Toasts/Toasts'

type Shown = Toast & { key?: string; onAction?: () => void }

/** At most this many at once. The oldest makes room. */
const ROOM = 3

let toasts: Shown[] = []
let next = 1
const listeners = new Set<() => void>()
const tell = () => listeners.forEach((listener) => listener())

/**
 * Shows a toast from anywhere on the site. One with a key replaces the last one with the same key,
 * so changing the accent five times in a row shows one toast, not five.
 */
export function showToast({ key, ...toast }: Omit<Shown, 'id'>) {
  const id = next++
  toasts = [...toasts.filter((t) => !key || t.key !== key), { ...toast, key, id }].slice(-ROOM)
  tell()
  return id
}

export function dismissToast(id: number) {
  toasts = toasts.filter((t) => t.id !== id)
  tell()
}

/** Runs the toast's action, and closes it. */
export function actOnToast(id: number) {
  toasts.find((t) => t.id === id)?.onAction?.()
  dismissToast(id)
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
export const useToasts = () => useSyncExternalStore(subscribe, () => toasts)
