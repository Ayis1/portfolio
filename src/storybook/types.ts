import type { ReactNode } from 'react'

export type Value = string | number | boolean
export type Args = Record<string, Value>
export type SetArg = (name: string, value: Value) => void

export type Control = {
  name: string
  label: string
  /** Dims the control while it would change nothing, like a number when there is no number to show. */
  when?: (args: Args) => boolean
} & (
  | { type: 'choice'; options: string[] }
  | { type: 'text'; maxLength: number }
  | { type: 'toggle'; hint?: string }
  | { type: 'range'; min: number; max: number; step?: number; unit?: string }
)

export type Story = {
  id: string
  name: string
  about: string
  /** Needs the whole width to show its large layout, so the controls go below it. */
  wide?: boolean
  /** Ids of the tokens this one is built with. */
  uses?: string[]
  controls: Control[]
  /** Named sets of arguments. The first is the default. */
  states: Record<string, Args>
  render: (args: Args, set: SetArg) => ReactNode
  code: (args: Args) => string
}
