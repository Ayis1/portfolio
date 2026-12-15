import { animate, motion, useMotionTemplate, useMotionValue, useTransform } from 'motion/react'
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { Card } from '../storybook/tokens/Card/Card'
import { Icon } from '../storybook/tokens/Icon/Icon'

const spring = { type: 'spring', stiffness: 260, damping: 34 } as const
const START = 52

type Props = {
  /** The finished thing. */
  finished: ReactNode
  /** The same thing as a working drawing, in the same place. */
  drawing: ReactNode
  /** Read aloud for the slider, like "How much of the finished clock to show". */
  label: string
}

/** Two sides of one thing: the finished one, and the drawing behind it. Drag the line to compare. */
export function BothSides({ finished, drawing, label }: Props) {
  const split = useMotionValue(100)
  const [value, setValue] = useState(START)
  const box = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)

  const hidden = useTransform(split, (x) => 100 - x)
  const clipPath = useMotionTemplate`inset(0 ${hidden}% 0 0)`
  const left = useMotionTemplate`${split}%`
  // A label leaves before the line runs into it
  const looks = useTransform(split, [24, 36], [0, 1])
  const works = useTransform(split, [64, 76], [1, 0])

  // It starts as an ordinary clock, then shows that there is more to it
  useEffect(() => {
    const intro = animate(split, START, { ...spring, stiffness: 60, damping: 16, delay: 0.7 })
    return () => intro.stop()
  }, [split])

  const placeOf = (e: PointerEvent) => {
    const { left, width } = box.current!.getBoundingClientRect()
    return Math.min(100, Math.max(0, ((e.clientX - left) / width) * 100))
  }
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    dragging.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    animate(split, placeOf(e), spring)
  }
  const onPointerMove = (e: PointerEvent) => {
    if (!dragging.current) return
    split.stop()
    split.set(placeOf(e))
  }
  const onPointerEnd = () => {
    dragging.current = false
    setValue(Math.round(split.get()))
  }

  return (
    <Card
      ref={box}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      className="group relative h-[27rem] cursor-ew-resize touch-pan-y overflow-hidden select-none sm:h-[32rem]"
    >
      <div aria-hidden className="blueprint absolute inset-0 bg-sunken">
        {drawing}
      </div>
      <motion.div style={{ clipPath }} className="absolute inset-0 bg-surface">
        {finished}
      </motion.div>

      <motion.p style={{ opacity: looks }} className="absolute bottom-5 left-6 font-medium">
        How it looks
      </motion.p>
      <motion.p
        style={{ opacity: works }}
        className="absolute right-6 bottom-5 font-medium text-accent"
      >
        How it works
      </motion.p>

      <input
        type="range"
        min={0}
        max={100}
        step={5}
        value={value}
        aria-label={label}
        onChange={(e) => {
          setValue(Number(e.target.value))
          animate(split, Number(e.target.value), spring)
        }}
        className="peer pointer-events-none absolute opacity-0"
      />
      <motion.div
        aria-hidden
        style={{ left }}
        className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-text peer-focus-visible:[&>span]:outline-3 peer-focus-visible:[&>span]:outline-offset-3"
      >
        <span className="absolute top-1/2 left-1/2 flex h-11 w-14 -translate-1/2 items-center justify-center rounded-full bg-text text-canvas outline-accent transition-[width,scale] duration-300 ease-bounce group-hover:w-17 group-active:scale-90">
          <Icon name="previous" className="size-5" />
          <Icon name="next" className="size-5" />
        </span>
      </motion.div>
    </Card>
  )
}

