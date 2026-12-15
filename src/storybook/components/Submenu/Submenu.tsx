import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { IconName } from '../../tokens/Icon/Icon'
import { MenuItem } from '../../tokens/MenuItem/MenuItem'

export type SubmenuItem = {
  id: string
  label: string
  icon?: IconName
  danger?: boolean
  /** Gives the item a level of its own, where one of these can be chosen. */
  options?: string[]
}

type Props = {
  label: string
  items: SubmenuItem[]
  /** The chosen option for each item that has them, by item id. */
  values: Record<string, string>
  onChange: (id: string, option: string) => void
  /** For items without options. */
  onSelect: (id: string) => void
  icons?: boolean
  /** Shows the chosen option beside each item. */
  showValues?: boolean
  initialOpen?: string
}

const ROW = 44
const PADDING = 12
const DIVIDER = 13

/** One menu with levels inside it. Going in and out slides sideways, and the menu changes height to fit. */
export function Submenu({
  label,
  items,
  values,
  onChange,
  onSelect,
  icons = true,
  showValues = true,
  initialOpen = '',
}: Props) {
  const [openId, setOpenId] = useState(initialOpen)
  const panel = useRef<HTMLDivElement>(null)
  const focusNext = useRef('')
  const timer = useRef(0)
  const open = items.find((item) => item.id === openId && item.options)

  useEffect(() => () => clearTimeout(timer.current), [])

  useEffect(() => {
    if (!focusNext.current) return
    const level = panel.current?.querySelector(`[data-level="${openId}"]`)
    const target = level?.querySelector<HTMLElement>(focusNext.current)
    ;(target ?? level?.querySelector('button'))?.focus({ preventScroll: true })
    focusNext.current = ''
  }, [openId])

  // A menu that is used from elsewhere should not pull the focus to itself
  const focusOn = (target: string) => {
    if (panel.current?.contains(document.activeElement)) focusNext.current = target
  }

  const enter = (id: string) => {
    clearTimeout(timer.current)
    focusOn('[aria-checked=true]')
    setOpenId(id)
  }
  const back = () => {
    clearTimeout(timer.current)
    focusOn(`[data-item="${openId}"]`)
    setOpenId('')
  }
  const choose = (id: string, option: string) => {
    onChange(id, option)
    // Long enough to see the check mark land
    clearTimeout(timer.current)
    timer.current = window.setTimeout(back, 260)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    const rows = [
      ...(panel.current?.querySelectorAll<HTMLElement>(`[data-level="${openId}"] button`) ?? []),
    ]
    const at = rows.indexOf(document.activeElement as HTMLElement)
    const focus = (i: number) => rows[(i + rows.length) % rows.length]?.focus()
    const item = items.find(({ id }) => id === rows[at]?.dataset.item)

    if (e.key === 'ArrowDown') focus(at + 1)
    else if (e.key === 'ArrowUp') focus(at - 1)
    else if (e.key === 'Home') focus(0)
    else if (e.key === 'End') focus(-1)
    else if (e.key === 'ArrowRight' && !open && item?.options) enter(item.id)
    else if ((e.key === 'ArrowLeft' || e.key === 'Escape') && open) back()
    else return
    e.preventDefault()
  }

  const height = PADDING + (open ? (open.options!.length + 1) * ROW + DIVIDER : items.length * ROW)
  const side = open ? 1 : -1

  return (
    <motion.div
      data-part="submenu"
      ref={panel}
      role="menu"
      aria-label={open ? open.label : label}
      onKeyDown={onKeyDown}
      initial={false}
      // The border is part of the height
      animate={{ height: height + 2 }}
      transition={{ type: 'spring', stiffness: 420, damping: 38 }}
      className="relative w-full max-w-xs overflow-hidden rounded-2xl border border-line bg-surface text-lg shadow-pop"
    >
      <AnimatePresence initial={false} mode="popLayout" custom={side}>
        <motion.div
          key={open ? open.id : 'top'}
          data-level={open ? open.id : ''}
          custom={side}
          variants={{
            enter: (s: number) => ({ x: `${s * 100}%`, opacity: 0 }),
            shown: { x: 0, opacity: 1 },
            leave: (s: number) => ({ x: `${s * -100}%`, opacity: 0 }),
          }}
          initial="enter"
          animate="shown"
          exit="leave"
          transition={{ type: 'spring', stiffness: 420, damping: 38 }}
          className="w-full p-1.5"
        >
          {open ? (
            <>
              <MenuItem role="menuitem" icon="previous" onClick={back} className="font-medium">
                {open.label}
              </MenuItem>
              <div role="separator" className="mx-3 my-1.5 h-px bg-line" />
              {open.options!.map((option) => (
                <MenuItem
                  key={option}
                  role="menuitemradio"
                  aria-checked={option === values[open.id]}
                  checked={option === values[open.id]}
                  onClick={() => choose(open.id, option)}
                >
                  {option}
                </MenuItem>
              ))}
            </>
          ) : (
            items.map((item) => (
              <MenuItem
                key={item.id}
                role="menuitem"
                data-item={item.id}
                aria-haspopup={item.options ? 'menu' : undefined}
                icon={icons ? item.icon : undefined}
                detail={showValues && item.options ? values[item.id] : undefined}
                leadsOn={Boolean(item.options)}
                danger={item.danger}
                onClick={() => (item.options ? enter(item.id) : onSelect(item.id))}
              >
                {item.label}
              </MenuItem>
            ))
          )}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  )
}
