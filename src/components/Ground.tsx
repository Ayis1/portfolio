import { motion, useMotionTemplate, useTransform, type MotionValue } from 'motion/react'
import { useEffect, useRef } from 'react'
import { useAccent, useTheme } from '../theme'

const SIZE = 1240
const GAP = 40 // between two dots
const REACH = SIZE / 2
const SPEED = 380 // pixels a ring travels in a second
const SHARPNESS = 1.5

type Props = {
  /** How far apart the layers are, from 0 to 3. The ground sinks along with them. */
  travel: MotionValue<number>
  /** The distance between two layers. */
  depth: number
  /** Counts up each time the database answers, which sends out a ring. */
  hits: number
}

/** A floor of dots under the stack. It tilts with the layers, and rings spread over it like water. */
export function Ground({ travel, depth, hits }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const ring = useRef<() => void>(null)
  const look = `${useTheme()} ${useAccent()}`
  const transform = useMotionTemplate`translateZ(${useTransform(travel, (t) => -40 - t * depth * 1.15)}px)`

  useEffect(() => {
    const board = canvas.current!
    const pen = board.getContext('2d')!
    const style = getComputedStyle(board)
    const soft = style.getPropertyValue('--soft')
    const accent = style.getPropertyValue('--accent')
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    let rings: number[] = []
    let frame = 0

    const draw = (now: number) => {
      rings = rings.filter((start) => ((now - start) / 1000) * SPEED < REACH + 100)
      pen.setTransform(SHARPNESS, 0, 0, SHARPNESS, 0, 0)
      pen.clearRect(0, 0, SIZE, SIZE)
      for (let x = GAP / 2; x < SIZE; x += GAP)
        for (let y = GAP / 2; y < SIZE; y += GAP) {
          const away = Math.hypot(x - REACH, y - REACH)
          const fade = Math.min(1, Math.max(0, (REACH - away) / (REACH * 0.6)))
          if (!fade) continue
          let lift = 0
          for (const start of rings) {
            const radius = (Math.max(0, now - start) / 1000) * SPEED
            lift = Math.max(lift, Math.exp(-(((away - radius) / 58) ** 2)))
          }
          const dot = (colour: string, alpha: number, radius: number) => {
            pen.globalAlpha = alpha
            pen.fillStyle = colour
            pen.beginPath()
            pen.arc(x, y, radius, 0, 7)
            pen.fill()
          }
          dot(soft, 0.42 * fade * (1 - lift), 2)
          if (lift > 0.02) dot(accent, lift * Math.min(1, fade * 1.4), 2 + 3.6 * lift)
        }
      // Nothing moves between two rings, so nothing is drawn either
      frame = rings.length ? requestAnimationFrame(draw) : 0
    }
    const send = () => {
      if (calm || document.hidden) return
      rings.push(performance.now())
      if (!frame) frame = requestAnimationFrame(draw)
    }

    ring.current = send
    draw(performance.now())
    return () => cancelAnimationFrame(frame)
  }, [look])

  useEffect(() => {
    if (hits) ring.current?.()
  }, [hits])

  return (
    <motion.canvas
      ref={canvas}
      aria-hidden
      width={SIZE * SHARPNESS}
      height={SIZE * SHARPNESS}
      style={{ width: SIZE, height: SIZE, left: '50%', top: '50%', margin: -REACH, transform }}
      className="pointer-events-none absolute max-w-none"
    />
  )
}
