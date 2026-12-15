const isMac = /Mac|iPhone|iPad/.test(navigator.platform)

/** How a key is drawn, and how it is read aloud. Anything else is shown as it is written. */
const named: Record<string, [drawn: string, spoken: string]> = {
  mod: isMac ? ['⌘', 'Command'] : ['Ctrl', 'Control'],
  cmd: ['⌘', 'Command'],
  '⌘': ['⌘', 'Command'],
  ctrl: isMac ? ['⌃', 'Control'] : ['Ctrl', 'Control'],
  alt: isMac ? ['⌥', 'Option'] : ['Alt', 'Alt'],
  shift: isMac ? ['⇧', 'Shift'] : ['Shift', 'Shift'],
  enter: ['↵', 'Enter'],
  delete: isMac ? ['⌫', 'Delete'] : ['Del', 'Delete'],
  esc: ['Esc', 'Escape'],
  up: ['↑', 'Up'],
  down: ['↓', 'Down'],
}

const read = (keys: string) =>
  keys
    // "⌘f" is a common way to write it too
    .replace(/⌘(?=[^+])/g, '⌘+')
    .split('+')
    .map((key) => key.trim())
    .filter(Boolean)
    .map((key) => named[key.toLowerCase()] ?? (key.length > 1 ? [key, key] : [key.toUpperCase(), key]))

type Props = {
  /** Keys with a plus between them, like "ctrl+f". "mod" is ⌘ on a Mac and Ctrl everywhere else. */
  keys: string
}

/** One drawn key for each key to press. */
export function Shortcut({ keys }: Props) {
  const list = read(keys)
  if (!list.length) return null
  return (
    <kbd data-part="shortcut" className="flex shrink-0 gap-1 font-sans">
      <span className="sr-only">{list.map(([, spoken]) => spoken).join(' ')}</span>
      {list.map(([drawn], i) => (
        <span
          key={i}
          aria-hidden
          className="grid h-6.5 min-w-6.5 place-items-center rounded-md border border-b-2 border-line bg-surface px-1.5 text-sm leading-none text-soft"
        >
          {drawn}
        </span>
      ))}
    </kbd>
  )
}
