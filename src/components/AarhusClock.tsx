import { useEffect, useState } from 'react'
import { BothSides } from './BothSides'

/*
 * Not in use right now. To bring it back, put <AarhusClock /> where <TrackedBrand /> is on the About page.
 */

/** A clock showing the time in Aarhus, and the drawing behind it. */
export function AarhusClock() {
  const time = useAarhusTime()
  return (
    <BothSides
      label="How much of the finished clock to show"
      finished={<Clock {...time} />}
      drawing={<Drawing {...time} />}
    />
  )
}

type Time = { hours: number; minutes: number; seconds: number; text: string }

const format = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Copenhagen',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})
const read = (): Time => {
  const text = format.format(new Date())
  const [hours, minutes, seconds] = text.split(':').map(Number)
  return { hours, minutes, seconds, text }
}

function useAarhusTime() {
  const [time, setTime] = useState(read)
  useEffect(() => {
    let timer = 0
    // Each tick waits for the next whole second, so it never drifts
    const wait = () => {
      timer = window.setTimeout(() => {
        setTime(read())
        wait()
      }, 1000 - (Date.now() % 1000) + 5)
    }
    wait()
    return () => clearTimeout(timer)
  }, [])
  return time
}

const anglesOf = ({ hours, minutes, seconds }: Time) => ({
  hour: (hours % 12) * 30 + minutes / 2,
  minute: minutes * 6 + seconds / 10,
  second: seconds * 6,
})
const C = 120
const R = 108
const face = 'size-60 overflow-visible sm:size-76'
const column = 'flex h-full flex-col items-center justify-center gap-5 pb-8'
const digits = 'text-4xl font-semibold tracking-tight tabular-nums'

function Clock(time: Time) {
  const { hour, minute, second } = anglesOf(time)
  return (
    <div className={column}>
      <svg viewBox="0 0 240 240" role="img" aria-label="A clock showing the time in Aarhus" className={face}>
        <circle cx={C} cy={C} r={R} className="fill-canvas stroke-line" strokeWidth={2} />
        {Array.from({ length: 60 }, (_, i) => (
          <line
            key={i}
            x1={C}
            x2={C}
            y1={C - R + 9}
            y2={C - R + (i % 5 ? 13 : 21)}
            transform={`rotate(${i * 6} ${C} ${C})`}
            strokeLinecap="round"
            strokeWidth={i % 5 ? 1.5 : 4}
            className={i % 5 ? 'stroke-soft/50' : 'stroke-text'}
          />
        ))}
        <g strokeLinecap="round" className="stroke-text">
          <path d={`M${C} ${C}V66`} strokeWidth={9} transform={`rotate(${hour} ${C} ${C})`} />
          <path d={`M${C} ${C}V38`} strokeWidth={6} transform={`rotate(${minute} ${C} ${C})`} />
        </g>
        <g
          transform={`rotate(${second} ${C} ${C})`}
          className="fill-accent stroke-accent"
          strokeLinecap="round"
        >
          {/* A new element every second, so it can overshoot and settle like a real one */}
          <g key={second} className="tick origin-center">
            <path d={`M${C} 142V28`} strokeWidth={2.5} />
            <circle cx={C} cy={C} r={6} />
          </g>
        </g>
      </svg>
      <div className="text-center">
        <p className={digits}>{time.text}</p>
        <p className="mt-1 text-lg text-soft">in Aarhus, where I live</p>
      </div>
    </div>
  )
}

/** The same clock as a working drawing, with the real numbers behind every hand. */
function Drawing(time: Time) {
  const { hour, minute, second } = anglesOf(time)
  const end = ((second - 90) * Math.PI) / 180
  const arc = 78
  const hands = [
    { angle: hour, length: 54 },
    { angle: minute, length: 82 },
    { angle: second, length: 92 },
  ]
  const note = 'fill-text stroke-none font-mono text-[8.5px]'
  return (
    <div className={column}>
      <svg viewBox="0 0 240 240" className={`${face} fill-none stroke-accent`} strokeWidth={1.25}>
        <path d="M120 -12V252M-12 120H252" className="stroke-soft/60" strokeDasharray="7 4 1.500 4" />
        <circle cx={C} cy={C} r={R} />
        <circle cx={C} cy={C} r={R - 21} strokeDasharray="3 4" className="stroke-soft/60" />
        {Array.from({ length: 12 }, (_, i) => (
          <rect
            key={i}
            x={C - 3}
            y={C - R + 8}
            width={6}
            height={14}
            transform={`rotate(${i * 30} ${C} ${C})`}
          />
        ))}
        {second > 0 && (
          <path
            d={`M${C} ${C}V${C - arc}A${arc} ${arc} 0 ${second > 180 ? 1 : 0} 1 ${C + arc * Math.cos(end)} ${C + arc * Math.sin(end)}Z`}
            className="fill-accent/15 stroke-none"
          />
        )}
        {hands.map(({ angle, length }, i) => (
          <g key={i} transform={`rotate(${angle} ${C} ${C})`}>
            <path d={`M${C} ${C}V${C - length}`} />
            <circle cx={C} cy={C - length} r={3.5} className="fill-sunken" />
          </g>
        ))}
        <circle cx={C} cy={C} r={3.5} className="fill-accent" />
        <text x={142} y={114} className={note}>
          r = {R}
        </text>
      </svg>
      <div className="relative text-center">
        <p className={`${digits} invisible`}>{time.text}</p>
        <p className="invisible mt-1 text-lg">in Aarhus, where I live</p>
        <p className="absolute inset-0 grid grid-cols-[auto_auto] content-center justify-center gap-x-3 text-left font-mono text-sm whitespace-nowrap sm:text-base">
          <span className="text-right text-soft">zone</span> Europe/Copenhagen
          <span className="text-right text-soft">second</span> {time.seconds} × 6° = {second}°
          <span className="text-right text-soft">minute</span> {minute.toFixed(1)}°
        </p>
      </div>
    </div>
  )
}
