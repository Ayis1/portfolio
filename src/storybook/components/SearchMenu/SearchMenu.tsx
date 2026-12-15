import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { Card } from '../../tokens/Card/Card'
import { MenuItem } from '../../tokens/MenuItem/MenuItem'
import { TextField } from '../../tokens/TextField/TextField'

export type SearchItem = { label: string; group: string; keys?: string }

type Props = {
  label: string
  items: SearchItem[]
  onSelect: (item: SearchItem) => void
  placeholder?: string
  loading?: boolean
  initialQuery?: string
  /** Puts the items under headings. */
  grouped?: boolean
  /** Shows each item's keyboard shortcut. */
  shortcuts?: boolean
}

/** Type to filter, arrow keys to move, Enter to choose. Focus never leaves the text field. */
export function SearchMenu({
  label,
  items,
  onSelect,
  placeholder,
  loading,
  initialQuery = '',
  grouped,
  shortcuts,
}: Props) {
  const id = useId()
  const [query, setQuery] = useState(initialQuery)
  const [active, setActive] = useState(0)
  const list = useRef<HTMLDivElement>(null)

  const words = query.toLowerCase().trim()
  const found = loading ? [] : items.filter((i) => i.label.toLowerCase().includes(words))

  const search = (text: string) => {
    setQuery(text)
    setActive(0)
    list.current?.scrollTo(0, 0)
  }

  // Keep the active item in sight, without moving the page itself
  useEffect(() => {
    const box = list.current
    const item = box?.querySelector<HTMLElement>('[aria-selected=true]')
    if (!box || !item) return
    const top = active === 0 ? 0 : item.offsetTop - 8
    const bottom = item.offsetTop + item.offsetHeight + 8
    if (top < box.scrollTop) box.scrollTop = top
    else if (bottom > box.scrollTop + box.clientHeight) box.scrollTop = bottom - box.clientHeight
  }, [active])

  const onKeyDown = (e: KeyboardEvent) => {
    const last = found.length - 1
    if (e.key === 'Escape' && query) search('')
    else if (last < 0) return
    else if (e.key === 'ArrowDown') setActive(active === last ? 0 : active + 1)
    else if (e.key === 'ArrowUp') setActive(active === 0 ? last : active - 1)
    else if (e.key === 'Enter') onSelect(found[active])
    else return
    e.preventDefault()
  }

  return (
    <Card data-part="search" tone="raised" className="w-full max-w-md overflow-hidden">
      <div className="p-2.5 pb-1">
        <TextField
          label={label}
          hideLabel
          icon="search"
          value={query}
          onChange={search}
          placeholder={placeholder}
          autoComplete="off"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={found.length > 0}
          aria-controls={`${id}-list`}
          aria-activedescendant={found.length ? `${id}-${active}` : undefined}
          onKeyDown={onKeyDown}
        />
      </div>

      <div ref={list} className="relative h-72 overflow-y-auto p-2.5 pt-1.5">
        {loading && (
          <div role="status">
            <span className="sr-only">Loading</span>
            {[62, 40, 54, 70, 46].map((w, i) => (
              <div key={w} className="flex h-11 items-center px-3">
                <div
                  className="h-4 animate-pulse rounded-md bg-sunken"
                  style={{ width: `${w}%`, animationDelay: `${i * 120}ms` }}
                />
              </div>
            ))}
          </div>
        )}
        {!loading && !found.length && (
          <div role="status" className="grid h-full place-content-center text-center">
            <p className="text-lg font-medium">No match for "{query}"</p>
            <p className="mt-1 text-soft">Try a shorter word.</p>
          </div>
        )}
        <div id={`${id}-list`} role="listbox" aria-label={label}>
          {found.map((item, i) => (
            <div key={item.label} role="presentation">
              {grouped && item.group !== found[i - 1]?.group && (
                <p aria-hidden className={`px-3 pb-1 text-sm text-soft ${i ? 'pt-3' : 'pt-1'}`}>
                  {item.group}
                </p>
              )}
              <MenuItem
                id={`${id}-${i}`}
                role="option"
                tabIndex={-1}
                aria-selected={i === active}
                active={i === active}
                shortcut={shortcuts ? item.keys : undefined}
                onPointerMove={() => setActive(i)}
                // Keep focus in the text field
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => onSelect(item)}
              >
                <Match text={item.label} part={words} />
              </MenuItem>
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}

/** Marks the part of the text that matches the search. */
function Match({ text, part }: { text: string; part: string }) {
  const at = part ? text.toLowerCase().indexOf(part) : -1
  if (at < 0) return text
  const end = at + part.length
  return (
    <>
      {text.slice(0, at)}
      <mark className="bg-transparent font-semibold text-accent">{text.slice(at, end)}</mark>
      {text.slice(end)}
    </>
  )
}
