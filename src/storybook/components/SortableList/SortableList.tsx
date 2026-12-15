import { Reorder, useDragControls } from 'motion/react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { IconButton } from '../../tokens/IconButton/IconButton'

type Props = {
  label: string
  items: string[]
  onChange: (items: string[]) => void
  numbered?: boolean
  /** Drag by the handle only, which leaves the text free to select. */
  handleOnly?: boolean
  disabled?: boolean
}

/** Drag to reorder, or focus a handle and use the arrow keys. */
export function SortableList({ label, items, onChange, numbered, handleOnly, disabled }: Props) {
  const [news, setNews] = useState('')
  const list = useRef<HTMLUListElement>(null)
  const moved = useRef<string | null>(null)

  // Moving an item in the document can drop its focus, so hand it back
  useEffect(() => {
    if (moved.current === null) return
    const handles = list.current?.querySelectorAll<HTMLElement>('[data-handle]')
    handles?.[items.indexOf(moved.current)]?.focus()
    moved.current = null
  }, [items])

  const move = (item: string, by: number) => {
    const from = items.indexOf(item)
    const to = from + by
    if (to < 0 || to >= items.length) return
    const next = items.filter((i) => i !== item)
    next.splice(to, 0, item)
    moved.current = item
    onChange(next)
    setNews(`${item} moved to place ${to + 1} of ${items.length}`)
  }

  return (
    <div data-part="sortable" className={`w-full max-w-md ${disabled ? 'opacity-40' : ''}`}>
      <Reorder.Group
        ref={list}
        axis="y"
        aria-label={label}
        values={items}
        onReorder={onChange}
        className="space-y-2"
      >
        {items.map((item, i) => (
          <Item
            key={item}
            item={item}
            place={numbered ? i + 1 : undefined}
            handleOnly={handleOnly}
            disabled={disabled}
            onMove={(by) => move(item, by)}
          />
        ))}
      </Reorder.Group>
      <p role="status" className="sr-only">
        {news}
      </p>
    </div>
  )
}

type ItemProps = {
  item: string
  place?: number
  handleOnly?: boolean
  disabled?: boolean
  onMove: (by: number) => void
}

function Item({ item, place, handleOnly, disabled, onMove }: ItemProps) {
  const controls = useDragControls()
  const [held, setHeld] = useState(false)

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
    e.preventDefault()
    onMove(e.key === 'ArrowUp' ? -1 : 1)
  }

  return (
    <Reorder.Item
      value={item}
      drag={disabled ? false : 'y'}
      dragListener={!handleOnly}
      dragControls={controls}
      onDragStart={() => setHeld(true)}
      onDragEnd={() => setHeld(false)}
      animate={{ scale: held ? 1.03 : 1 }}
      className={`group relative flex h-14 items-center gap-3 rounded-2xl border bg-surface pr-5 pl-2 text-lg transition-[border-color,box-shadow] duration-200 ${held ? 'z-10 border-accent shadow-pop' : 'border-line'} ${disabled ? '' : `hover:shadow-lift ${held ? '' : 'hover:border-soft'}`} ${handleOnly || disabled ? '' : 'cursor-grab touch-none select-none active:cursor-grabbing'}`}
    >
      <IconButton
        icon="grip"
        label={`Move ${item}. Use the arrow keys.`}
        title="Drag, or use the arrow keys"
        data-handle
        disabled={disabled}
        onKeyDown={onKeyDown}
        onPointerDown={(e) => handleOnly && controls.start(e)}
        className={`touch-none group-hover:text-text ${held ? 'text-accent' : ''} ${disabled ? '' : 'cursor-grab! active:cursor-grabbing!'}`}
      />
      <span className="flex-1 truncate font-medium">{item}</span>
      {place !== undefined && <span className="text-soft tabular-nums">{place}</span>}
    </Reorder.Item>
  )
}
