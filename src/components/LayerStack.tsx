import {
  animate,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react'
import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { Icon } from '../storybook/tokens/Icon/Icon'
import { Ground } from './Ground'
import { Switch } from '../storybook/tokens/Switch/Switch'
import { accents, apply, useAccent, useTheme, type Accent, type Settings } from '../theme'

const WIDTH = 420
const HEIGHT = 330
const GAP = 130 // between two layers when the stack is open
const TILT = 56
const SPIN = -44
const HOP = 280 // milliseconds for the request to cross one gap

// Where the swatches sit. The components layer mirrors them.
const EDGE = 18
const SWITCH_TOP = 108
const SWITCH_HEIGHT = 62
const SWATCH_TOP = 182
const SWATCH_HEIGHT = 62
const SWATCH_GAP = 8
const SWATCH_WIDTH = (WIDTH - 4 - 2 * EDGE - 4 * SWATCH_GAP) / 5
const centreOf = (accent: Accent) =>
  2 + EDGE + SWATCH_WIDTH / 2 + accents.indexOf(accent) * (SWATCH_WIDTH + SWATCH_GAP)
const SWITCH_CENTRE = WIDTH - EDGE - 40
// The request leaves from the status line, which is in plain sight on every layer
const SIGNAL_TOP = 285

const INTERFACE = 0
const COMPONENTS = 1
const API = 2
const DATABASE = 3

const clamp = (n: number) => Math.min(1, Math.max(0, n))
const smooth = (n: number) => n * n * (3 - 2 * n)
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

type Call = {
  key: number
  text: string
  answered: boolean
  /** For a health check: how long the answer took. */
  ms?: number
}

const ROOM_FOR = 5
/** One more than there is room for: the one on its way out at the top. */
const KEPT = ROOM_FOR + 1
const ROW = 42
const ROW_GAP = 8
const firstCalls = ['GET /me', 'GET /projects', 'GET /stories', 'GET /settings'].map(
  (text, i): Call => ({ key: i - 4, text, answered: true }),
)

/**
 * A tiny settings panel, split into the layers it is made of. Changing something sends a request
 * down through the stack, and when the answer is back at the top, the whole site changes with it.
 */
export function LayerStack({ apart }: { apart: boolean }) {
  // Each layer keeps its own copy of the settings, so a change reaches them one at a time.
  const accent = useAccent()
  const theme = useTheme()
  const current: Settings = { accent, theme }
  const [picked, setPicked] = useState(current)
  const [rendered, setRendered] = useState(current)
  const [stored, setStored] = useState(current)
  const [changed, setChanged] = useState<keyof Settings | null>(null)
  const [calls, setCalls] = useState<Call[]>(firstCalls)
  const [lit, setLit] = useState<number | null>(null)
  const [hits, setHits] = useState(0)
  const panel = useRef<HTMLDivElement>(null)
  const checks = useRef(0)
  // Where the new look opens from: the control that was used
  const origin = useRef<Element | null>(null)
  const busy = useRef(false)
  const seen = useInView(panel)

  useEffect(() => {
    busy.current = lit !== null
  }, [lit])

  // The API asks the database how it is doing, and the ground answers with a ring
  useEffect(() => {
    if (!seen || reducedMotion()) return
    const waits: number[] = []
    const timer = setInterval(() => {
      if (document.hidden || busy.current) return
      // Far from the keys the changes use, so the two never meet
      const key = 1_000_000 + checks.current++
      const check: Call = { key, text: 'GET /health', answered: false, ms: 8 + Math.round(Math.random() * 14) }
      setCalls((all) => [...all, check].slice(-KEPT))
      waits.push(
        window.setTimeout(() => setHits((n) => n + 1), HOP),
        window.setTimeout(
          () => setCalls((all) => all.map((c) => (c.key === key ? { ...c, answered: true } : c))),
          HOP * 2,
        ),
      )
    }, 5000)
    return () => {
      clearInterval(timer)
      waits.forEach(clearTimeout)
    }
  }, [seen])
  const timers = useRef<number[]>([])
  const count = useRef(1)
  const latest = useRef(current)

  // One value drives the whole movement, so it can turn around halfway and stay in step.
  const open = useMotionValue(0)
  const turn = useTransform(open, (o) => smooth(clamp(o / 0.6)))
  const travel = useTransform(open, (o) => 3 * smooth(clamp((o - 0.25) / 0.75)))

  const dragTilt = useSpring(0, { stiffness: 120, damping: 20 })
  const dragSpin = useSpring(0, { stiffness: 120, damping: 20 })
  const drag = useRef<{ x: number; y: number; tilt: number; spin: number } | null>(null)

  const tilt = useTransform([turn, dragTilt], ([t, d]: number[]) => t * (TILT + d))
  const spin = useTransform([turn, dragSpin], ([t, d]: number[]) => t * (SPIN + d))
  const rise = useTransform(travel, (t) => (t * GAP) / 2)
  const zoom = useTransform(turn, (t) => 1.18 - 0.18 * t)
  const scene = useMotionTemplate`scale(${zoom}) rotateX(${tilt}deg) rotateZ(${spin}deg) translateZ(${rise}px)`

  const depth = useMotionValue(0)
  const signal = useMotionValue(0)
  const signalAt = useMotionTemplate`translateZ(${useTransform(depth, (d) => 3 - d * GAP)}px)`
  const trail = useTransform(depth, (d) => d * GAP)

  const stop = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    depth.stop()
    signal.stop()
    signal.set(0)
    setLit(null)
  }

  /** Brings every layer up to date at once. */
  const settle = () => {
    setRendered(latest.current)
    setStored(latest.current)
    apply(latest.current)
    setCalls((all) => all.map((c) => ({ ...c, answered: true })))
  }

  useEffect(() => {
    const target = apart ? 1 : 0
    stop()
    settle()
    if (!apart) {
      dragTilt.set(0)
      dragSpin.set(0)
    }
    if (reducedMotion()) {
      open.jump(target)
      return
    }
    const movement = animate(open, target, {
      duration: 0.2 + 1.3 * Math.abs(target - open.get()),
      ease: 'linear',
      // On first sight it should read as an ordinary app before it opens up
      delay: apart && open.get() === 0 && count.current === 1 ? 0.7 : 0,
    })
    return () => movement.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apart])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  // The button in the header can change the theme as well
  useEffect(() => {
    latest.current = { ...latest.current, theme }
    setPicked((s) => ({ ...s, theme }))
    setRendered((s) => ({ ...s, theme }))
    setStored((s) => ({ ...s, theme }))
  }, [theme])

  const change = (part: Partial<Settings>) => {
    stop()
    latest.current = { ...latest.current, ...part }
    const [[name, value]] = Object.entries(part)
    setPicked(latest.current)
    setChanged(name as keyof Settings)
    // Dark mode opens from the button in the header, the same as everywhere else on the site
    origin.current = part.theme
      ? document.querySelector('.theme-button')
      : (panel.current?.querySelector(`input[aria-label="${part.accent}"]`)?.parentElement ?? panel.current)
    const call = { key: count.current++, text: `PUT /settings { ${name}: ${value} }` }
    const send = (answered: boolean) =>
      setCalls((all) => {
        // A new change can interrupt the one before. That one still went through.
        const earlier = all.filter((c) => c.key !== call.key).map((c) => ({ ...c, answered: true }))
        return [...earlier, { ...call, answered }].slice(-KEPT)
      })
    const later = (hops: number, run: () => void) =>
      timers.current.push(window.setTimeout(run, hops * HOP))

    if (!apart) {
      // Put together there is nothing to follow, so the change comes at once, like anywhere else.
      // The layers below still catch up, out of sight.
      apply(latest.current, origin.current)
      send(false)
      later(1.5, () => {
        send(true)
        setHits((n) => n + 1)
        settle()
      })
      return
    }

    setLit(INTERFACE)
    later(1, () => {
      setLit(COMPONENTS)
      setRendered(latest.current)
    })
    later(2, () => {
      setLit(API)
      send(false)
    })
    later(3, () => {
      setLit(DATABASE)
      setStored(latest.current)
      setHits((n) => n + 1)
    })
    later(4.5, () => {
      setLit(API)
      send(true)
    })
    later(5.5, () => setLit(COMPONENTS))
    later(6.5, () => {
      setLit(INTERFACE)
    })
    // Once the signal is home, so the change does not freeze it on the way
    later(7.1, () => apply(latest.current, origin.current))
    later(7.5, () => setLit(null))

    if (reducedMotion()) return
    const duration = (HOP * 6.5) / 1000
    depth.jump(0)
    // Down, a short rest in the database, and up again
    animate(depth, [0, 3, 3, 0], { duration, times: [0, 3 / 6.5, 3.5 / 6.5, 1], ease: 'linear' })
    animate(signal, [0, 1, 1, 0], { duration: duration + 0.15, times: [0, 0.05, 0.93, 1] })
  }

  const startDrag = (e: PointerEvent) => {
    if (!apart || (e.target as Element).closest('label')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, y: e.clientY, tilt: dragTilt.get(), spin: dragSpin.get() }
  }
  const moveDrag = (e: PointerEvent) => {
    const from = drag.current
    if (!from) return
    dragSpin.set(Math.max(-36, Math.min(40, from.spin + (e.clientX - from.x) * 0.22)))
    dragTilt.set(Math.max(-24, Math.min(14, from.tilt - (e.clientY - from.y) * 0.15)))
  }
  const endDrag = () => (drag.current = null)

  const x = changed === 'theme' ? SWITCH_CENTRE : centreOf(picked.accent)
  const layer = (index: number) => ({ index, travel, lit: lit === index, x })

  return (
    <div
      onPointerDown={startDrag}
      onPointerMove={moveDrag}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      // The card is wider than a phone before it is scaled down. The column stays as wide as the space,
      // so the card is centred in it instead of starting at its left edge
      className={`grid h-full grid-cols-[minmax(0,1fr)] touch-pan-y place-items-center select-none [perspective:1800px] ${apart ? 'cursor-grab active:cursor-grabbing' : ''}`}
    >
      <div className="scale-[0.62] transform-3d sm:scale-90 lg:scale-[0.82] xl:scale-100 2xl:scale-[1.12] [@media(min-width:64rem)_and_(max-height:50rem)]:scale-[0.78]">
        <motion.div
          style={{ width: WIDTH, height: HEIGHT, transform: scene }}
          ref={panel}
          className="relative transform-3d"
        >
          <Ground travel={travel} depth={GAP} hits={hits} />
          <Layer {...layer(DATABASE)} name="Database">
            <div className="absolute inset-x-[18px] bottom-4 font-mono text-[15px]">
              <Row className="text-soft" cells={['id', 'name', 'value']} />
              <Row cells={['1', 'font', 'Lexend']} />
              <Row cells={['2', 'language', 'English']} />
              <Row cells={['3', 'theme', stored.theme]} strong />
              <Row cells={['4', 'accent', stored.accent]} strong />
            </div>
          </Layer>

          <Layer {...layer(API)} name="API">
            {/* Every row has a slot. A new one takes the bottom, and the rest move up one */}
            <div
              className="absolute inset-x-[18px] bottom-[18px] font-mono text-[15px]"
              style={{ height: ROOM_FOR * ROW + (ROOM_FOR - 1) * ROW_GAP }}
            >
              {calls.map((call, i) => {
                const slot = ROOM_FOR - calls.length + i
                return (
                  <p
                    key={call.key}
                    style={{ translate: `0 ${slot * (ROW + ROW_GAP)}px`, height: ROW }}
                    className={`absolute inset-x-0 top-0 flex items-center justify-between gap-3 rounded-xl bg-sunken px-4 transition-[translate,opacity,scale] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] starting:scale-95 starting:opacity-0 motion-reduce:transition-none ${slot < 0 ? 'scale-95 opacity-0' : ''}`}
                  >
                    <span className="flex items-center gap-2.5">
                      {call.ms !== undefined && (
                        <span aria-hidden className="relative size-2">
                          <span className="absolute inset-0 animate-[ping_1.2s_cubic-bezier(0,0,0.2,1)] rounded-full bg-accent" />
                          <span className="absolute inset-0 rounded-full bg-accent" />
                        </span>
                      )}
                      {call.text}
                    </span>
                    <span className={`flex gap-3 tabular-nums ${call.answered ? 'text-accent' : 'text-soft'}`}>
                      {call.answered && call.ms !== undefined && <span className="text-soft">{call.ms} ms</span>}
                      {call.answered ? 200 : '...'}
                    </span>
                  </p>
                )
              })}
            </div>
          </Layer>

          <Layer {...layer(COMPONENTS)} name="Components">
            <Outline
              on={rendered.theme === 'dark'}
              className="absolute font-mono text-[15px]"
              style={{ left: EDGE, right: EDGE, top: SWITCH_TOP, height: SWITCH_HEIGHT }}
            >
              {'<Switch>'}
            </Outline>
            <div
              className="absolute flex font-mono text-[11px]"
              style={{ left: EDGE, right: EDGE, top: SWATCH_TOP, height: SWATCH_HEIGHT, gap: SWATCH_GAP }}
            >
              {accents.map((accent) => (
                <Outline key={accent} on={accent === rendered.accent} className="flex-1">
                  {'<Swatch>'}
                </Outline>
              ))}
            </div>
            <Outline
              on={lit === COMPONENTS}
              className="absolute inset-x-[18px] bottom-[18px] h-[50px] font-mono text-[15px]"
            >
              {'<Status>'}
            </Outline>
          </Layer>

          <Layer {...layer(INTERFACE)} name="Make this site yours" live>
            <p className="mt-1 text-lg text-soft">Pick a colour, or turn off the lights.</p>
            <div
              className="absolute flex items-center rounded-2xl bg-sunken px-5"
              style={{ left: EDGE, right: EDGE, top: SWITCH_TOP, height: SWITCH_HEIGHT }}
            >
              <Switch
                size="small"
                label="Dark mode"
                checked={picked.theme === 'dark'}
                onChange={(dark) => change({ theme: dark ? 'dark' : 'light' })}
              />
            </div>
            <Swatches value={picked.accent} onPick={(accent) => change({ accent })} />
            <Status
              settings={current}
              waiting={picked.accent !== accent || picked.theme !== theme}
              changed={changed}
            />
          </Layer>

          {changed && (
            <motion.div
              aria-hidden
              style={{ left: x, top: SIGNAL_TOP, opacity: signal }}
              className="pointer-events-none absolute size-0 transform-3d"
            >
              {/* Turned on its edge, so it hangs straight down from the interface */}
              <motion.span
                style={{ height: trail, transform: 'rotateX(-90deg)' }}
                className="absolute top-0 -left-[1.5px] w-[3px] origin-top bg-accent/60"
              />
              <motion.span
                style={{ transform: signalAt }}
                className="absolute -top-2.5 -left-2.5 size-5 rounded-full bg-accent ring-6 ring-accent/25"
              />
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  )
}

type LayerProps = {
  index: number
  travel: MotionValue<number>
  lit: boolean
  /** Where the request goes through. */
  x: number
  name: string
  /** The top layer is the real thing; the ones below only illustrate it. */
  live?: boolean
  /** Something small at the other end of the name. */
  children: ReactNode
}

function Layer({ index, travel, lit, x, name, live, children }: LayerProps) {
  // The layers fall together, and each one stops when it reaches its own depth.
  const fall = useTransform(travel, (t) => Math.min(t, index) * GAP)
  const transform = useMotionTemplate`translateZ(${useTransform(fall, (f) => -f - index * 0.4)}px)`
  const opacity = useTransform(fall, [0, 36], live ? [1, 1] : [0, 1])
  const visibility = useTransform(fall, (f) => (live || f > 0.5 ? 'visible' : 'hidden'))

  return (
    <motion.div
      aria-hidden={!live}
      style={{ transform, opacity, visibility }}
      className={`absolute inset-0 rounded-3xl border-2 bg-surface p-[18px] transition-[border-color] duration-200 ${live ? 'shadow-pop' : 'pointer-events-none shadow-[0_0_30px_rgb(0_0_0/0.09)]'} ${lit ? 'border-accent' : 'border-line'}`}
    >
      <p
        className={`font-semibold tracking-tight transition-colors duration-200 ${live ? 'text-[1.7rem] leading-tight' : 'text-base'} ${lit && !live ? 'text-accent' : ''}`}
      >
        {name}
      </p>
      {children}
      {lit && (
        <motion.span
          aria-hidden
          initial={{ scale: 0.3, opacity: 0.9 }}
          animate={{ scale: 1.6, opacity: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          style={{ left: x - 42, top: SIGNAL_TOP - 42 }}
          className="pointer-events-none absolute size-20 rounded-full border-3 border-accent motion-reduce:hidden"
        />
      )}
    </motion.div>
  )
}

type SwatchesProps = { value: Accent; onPick: (accent: Accent) => void }

function Swatches({ value, onPick }: SwatchesProps) {
  const name = useId()
  return (
    <fieldset
      className="absolute"
      style={{ left: EDGE, right: EDGE, top: SWATCH_TOP, height: SWATCH_HEIGHT }}
    >
      <legend className="sr-only">Accent colour</legend>
      <div className="flex h-full" style={{ gap: SWATCH_GAP }}>
        {accents.map((accent) => (
          <label
            key={accent}
            title={accent}
            className="group relative grid flex-1 cursor-pointer place-items-center rounded-2xl bg-sunken transition-colors duration-150 hover:bg-line has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-text"
          >
            <input
              type="radio"
              name={name}
              checked={accent === value}
              onChange={() => onPick(accent)}
              aria-label={accent}
              className="absolute inset-0 cursor-[inherit] opacity-0"
            />
            <span
              data-accent={accent}
              className={`pointer-events-none grid place-items-center bg-accent text-surface transition-all duration-200 ease-out ${accent === value ? 'size-full rounded-2xl' : 'size-8 rounded-full group-hover:size-10 group-active:size-7'}`}
            >
              <Icon
                name="check"
                strokeWidth={3}
                className={`size-6 transition duration-200 ${accent === value ? '' : 'scale-50 opacity-0'}`}
              />
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

type StatusProps = { settings: Settings; waiting: boolean; changed: keyof Settings | null }

function Status({ settings: { accent, theme }, waiting, changed }: StatusProps) {
  const done = changed && !waiting
  const news =
    changed === 'theme'
      ? `The lights are ${theme === 'dark' ? 'off' : 'on'}`
      : `The whole site is ${accent} now`
  return (
    <p
      role="status"
      className={`absolute inset-x-[18px] bottom-[18px] flex h-[50px] items-center justify-center gap-2.5 rounded-2xl text-lg font-medium ${done ? 'bg-accent text-on-accent' : 'bg-sunken text-soft'}`}
    >
      {waiting && <Icon name="spinner" strokeWidth={3} className="size-5 animate-spin" />}
      {waiting ? 'Saving' : done ? news : `Right now it's ${accent}`}
    </p>
  )
}

type OutlineProps = { on: boolean; className: string; style?: CSSProperties; children: ReactNode }

function Outline({ on, className, style, children }: OutlineProps) {
  return (
    <div
      style={style}
      className={`grid place-items-center rounded-2xl border-2 border-dashed transition-colors duration-200 ${on ? 'border-accent text-accent' : 'border-line text-soft'} ${className}`}
    >
      {children}
    </div>
  )
}

type RowProps = { cells: string[]; strong?: boolean; className?: string }

function Row({ cells, strong, className = '' }: RowProps) {
  return (
    <div className={`grid grid-cols-[3rem_1fr_4.5rem] border-t border-line py-2 ${className}`}>
      {cells.map((cell, i) => (
        <span key={i} className={strong && i === 2 ? 'text-accent' : ''}>
          {cell}
        </span>
      ))}
    </div>
  )
}
