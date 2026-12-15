import { motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import type { Shot } from '../content'
import { Button } from '../storybook/tokens/Button/Button'
import { Screenshot } from '../storybook/tokens/Screenshot/Screenshot'

/** A pile of screenshots. The front one moves to the back when you ask for the next. */
export function ScreenStack({ shots }: { shots: Shot[] }) {
  const [front, setFront] = useState(0)
  const still = useReducedMotion()
  const go = (by: number) => setFront((f) => (f + by + shots.length) % shots.length)

  return (
    <div role="group" aria-roledescription="carousel" aria-label="Screenshots">
      <div className="relative aspect-[2040/1080]" style={{ marginTop: `${(shots.length - 1) * 1.6}%` }}>
        {shots.map((shot, i) => {
          const depth = (i - front + shots.length) % shots.length
          return (
            <motion.div
              key={shot.src}
              aria-hidden={depth > 0}
              initial={false}
              animate={{ y: `${depth * -5.5}%`, scale: 1 - depth * 0.06 }}
              transition={still ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 28 }}
              style={{ zIndex: shots.length - depth }}
              onClick={() => go(1)}
              className="absolute inset-0 cursor-pointer overflow-hidden rounded-lg border border-line bg-surface shadow-[0_-4px_30px_rgb(0_0_0/0.12)] md:rounded-2xl"
            >
              {/* All of them at once: the ones behind peek out from the start */}
              <Screenshot src={shot.src} alt={shot.caption} eager />
            </motion.div>
          )
        })}
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <p aria-live="polite" className="text-lead">
          {shots[front].caption}
        </p>
        <div className="flex gap-2">
          <Button variant="secondary" size="small" onClick={() => go(-1)}>
            Previous
          </Button>
          <Button variant="secondary" size="small" onClick={() => go(1)}>
            Next
          </Button>
        </div>
      </div>
    </div>
  )
}
