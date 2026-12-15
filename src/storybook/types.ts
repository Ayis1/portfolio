import type { ReactNode } from 'react'

export type Value = string | number | boolean
export type Args = Record<string, Value>
export type SetArg = (name: string, value: Value) => void

export type Control = { name: string; label: string } & (
  | { type: 'choice'; options: string[] }
  | { type: 'text'; maxLength: number }
  | { type: 'toggle'; hint?: string }
  | { type: 'range'; min: number; max: number; step?: number; unit?: string }
)

export type Story = {
  id: string
  name: string
  about: string
  /** Ids of the tokens this one is built with. */
  uses?: string[]
  controls: Control[]
  /** Named sets of arguments. The first is the default. */
  states: Record<string, Args>
  render: (args: Args, set: SetArg) => ReactNode
  code: (args: Args) => string
}
