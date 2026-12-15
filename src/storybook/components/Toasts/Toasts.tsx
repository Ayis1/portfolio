import { AnimatePresence, motion } from 'motion/react'
import { Button } from '../../tokens/Button/Button'
import { IconButton } from '../../tokens/IconButton/IconButton'
import { StatusBadge, type Tone } from '../../tokens/StatusBadge/StatusBadge'

export type Toast = {
  id: number
  message: string
  tone: Tone
  action?: string
  /** Seconds before it closes. Leave it out to keep the toast until it is dismissed. */
  duration?: number
}

type Props = {
  toasts: Toast[]
  onDismiss: (id: number) => void
  onAction?: (id: number) => void
}

/** Messages that close by themselves, but wait while you point at them. Swipe one aside to dismiss it. */
export function Toasts({ toasts, onDismiss, onAction }: Props) {
  return (
    <ul data-part="toasts" aria-live="polite" className="group/list w-full max-w-md space-y-2.5">
      <AnimatePresence initial={false} mode="popLayout">
        {toasts.map(({ id, message, tone, action, duration }) => (
          <motion.li
            key={id}
            layout
            initial={{ opacity: 0, y: 28, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 80, transition: { duration: 0.2 } }}
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
            drag="x"
            dragSnapToOrigin
            dragElastic={{ left: 0.05, right: 1 }}
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={(_, { offset, velocity }) => {
              if (offset.x > 110 || velocity.x > 600) onDismiss(id)
            }}
            className="relative flex cursor-grab touch-pan-y items-center gap-3 overflow-hidden rounded-2xl border border-line bg-surface p-3 shadow-pop select-none active:cursor-grabbing"
          >
            <StatusBadge tone={tone} />
            <span className="min-w-0 flex-1 leading-snug">{message}</span>
            <span className="flex shrink-0 items-center">
              {action && (
                <Button variant="quiet" size="small" onClick={() => onAction?.(id)}>
                  {action}
                </Button>
              )}
              <IconButton size="small" icon="close" label="Dismiss" onClick={() => onDismiss(id)} />
            </span>
            {Boolean(duration) && (
              <span
                aria-hidden
                style={{ animationDuration: `${duration}s` }}
                onAnimationEnd={() => onDismiss(id)}
                className="countdown absolute inset-x-0 bottom-0 h-[3px] origin-left bg-soft/50 group-focus-within/list:[animation-play-state:paused] group-hover/list:[animation-play-state:paused]"
              />
            )}
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  )
}
