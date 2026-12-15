import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { BothSides } from './BothSides'

/*
 * A made-up brand that this partner promotes already, on a card like the ones on the Adtraction
 * platform: what it pays, what the partner's links have done for it, and a link for the next post.
 */
const brand = { name: 'Nordvik Outdoor', id: 4182, category: 'Sport & outdoors', rate: 0.12 }
const number = new Intl.NumberFormat('en-GB')

/** beat counts the changes, so a number that changes can light up again each time. */
type Stats = { clicks: number; earned: number; beat: number; changed: 'clicks' | 'sale' }

/** Now and then someone clicks a link, and now and then a click turns into a sale. */
function useTracking(): Stats {
  const [stats, setStats] = useState<Stats>({
    clicks: 1284,
    earned: 2912,
    beat: 0,
    changed: 'clicks',
  })
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setInterval(() => {
      if (document.hidden) return
      setStats((s) => {
        const beat = s.beat + 1
        // About one click in four becomes a sale here, to give the demo something to show
        if (Math.random() < 0.25) {
          const order = 300 + Math.round(Math.random() * 600)
          return { ...s, earned: s.earned + Math.round(order * brand.rate), beat, changed: 'sale' }
        }
        return { ...s, clicks: s.clicks + 1, beat, changed: 'clicks' }
      })
    }, 2200)
    return () => clearInterval(timer)
  }, [])
  return stats
}

/**
 * A brand card from an affiliate platform, and the drawing behind it: the parts it is made of,
 * and the tracking that keeps its numbers true.
 */
export function TrackedBrand() {
  const stats = useTracking()
  return (
    <BothSides
      label="How much of the finished card to show"
      finished={<BrandCard stats={stats} />}
      drawing={<BrandCard stats={stats} drawing />}
    />
  )
}

const column = 'flex h-full flex-col items-center justify-center gap-5 px-6 pb-10 sm:gap-6'

function BrandCard({ stats, drawing }: { stats: Stats; drawing?: boolean }) {
  const card = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)))
    observer.observe(card.current!)
    return () => observer.disconnect()
  }, [])
  // Earnings per click, worked out from the two numbers beside it on the card
  const epc = (stats.earned / stats.clicks).toFixed(2)

  return (
    <div className={column}>
      <div className="relative w-[min(22rem,100%)]">
        {drawing && (
          <p className="absolute -top-7 inset-x-0 flex items-center gap-2 font-mono text-xs text-accent">
            <span className="h-px flex-1 bg-accent/50" />
            {width + 42} px
            <span className="h-px flex-1 bg-accent/50" />
          </p>
        )}
        <div
          ref={card}
          className={`rounded-3xl p-5 ${drawing ? 'border border-dashed border-accent' : 'border border-line bg-surface shadow-pop'}`}
        >
          <div className="flex items-center gap-3">
            <Part name="<Logo>" drawing={drawing} edge="rounded-2xl">
              <span className="grid size-12 place-items-center rounded-2xl bg-accent/15 text-xl font-semibold text-accent">
                N
              </span>
            </Part>
            <Part name="<Brand>" drawing={drawing} grow>
              <p className="truncate text-lg leading-tight font-semibold">{brand.name}</p>
              <p className="truncate text-soft">{brand.category}</p>
            </Part>
          </div>
          <div className="mt-5 flex items-center justify-between gap-3">
            <Part name={`<Commission rate={${brand.rate}}>`} drawing={drawing}>
              <p className="flex items-baseline gap-2 whitespace-nowrap">
                <span className="text-3xl font-semibold tracking-tight sm:text-4xl">{brand.rate * 100}%</span>
                <span className="text-soft">per sale</span>
              </p>
            </Part>
            {/* This partner promotes the brand already, so the numbers below are its own */}
            <Part name="<Badge>" drawing={drawing} edge="rounded-full">
              <span className="flex h-7 items-center rounded-full bg-accent/15 px-3 text-sm font-medium text-accent">
                Approved
              </span>
            </Part>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <Stat label="Clicks" value={number.format(stats.clicks)} beat={stats.changed === 'clicks' ? stats.beat : 0} drawing={drawing} />
            <Stat label="Earned" value={`${number.format(stats.earned)} kr`} beat={stats.changed === 'sale' ? stats.beat : 0} drawing={drawing} />
            {/* Changes with every click and every sale */}
            <Stat label="EPC" value={`${epc} kr`} beat={stats.beat} drawing={drawing} />
          </div>
          <Part name="<Button>" drawing={drawing} edge="rounded-xl" className="mt-5">
            <span className="flex h-11 items-center justify-center rounded-xl bg-text font-medium text-canvas">
              Copy tracking URL
            </span>
          </Part>
        </div>
      </div>

      {/* Same height on both sides, so the card sits in the same place */}
      <div className="grid text-center">
        <p className={`col-start-1 row-start-1 self-center text-lg text-soft ${drawing ? 'invisible' : ''}`}>
          Live numbers, from a brand you promote
        </p>
          {/* The call behind the numbers: totals come back, and EPC is worked out from them in code */}
          <pre
            className={`col-start-1 row-start-1 justify-self-center text-left font-mono text-sm leading-snug ${drawing ? '' : 'invisible'}`}
          >
            <span className="text-soft">GET</span> /brands/{brand.id}/stats{'\n'}
            {'{\n  '}
            <span className="text-soft">"clicks"</span>:{' '}
            <Beat on={stats.changed === 'clicks' ? stats.beat : 0}>{stats.clicks}</Beat>
            {',\n  '}
            <span className="text-soft">"earned"</span>:{' '}
            <Beat on={stats.changed === 'sale' ? stats.beat : 0}>{stats.earned}</Beat>
            {'\n}\n'}
            epc = earned / clicks <span className="text-soft">{'// '}</span>
            <Beat on={stats.beat}>{epc} kr</Beat>
          </pre>
      </div>
    </div>
  )
}

type PartProps = {
  name: string
  /** For a part with a box of its own: the outline follows its edge, so it is drawn at its real size. */
  edge?: string
  drawing?: boolean
  grow?: boolean
  className?: string
  children: ReactNode
}

/** On the drawing, each part is an outline with its name, over a faint copy of what it holds. */
function Part({ name, edge, drawing, grow, className = '', children }: PartProps) {
  return (
    <div className={`relative ${grow ? 'min-w-0 flex-1' : ''} ${className}`}>
      <div className={drawing ? 'opacity-15' : ''}>{children}</div>
      {drawing && (
        <span className={`absolute border border-dashed border-accent/70 ${edge ? `inset-0 ${edge}` : '-inset-1 rounded-xl'}`}>
          <span className="absolute -top-2 left-2 bg-sunken px-1 font-mono text-[11px] leading-4 whitespace-nowrap text-accent">
            {name}
          </span>
        </span>
      )}
    </div>
  )
}

type StatProps = { label: string; value: string; beat: number; drawing?: boolean }

/** A number that lights up for a moment when it changes. */
function Stat({ label, value, beat, drawing }: StatProps) {
  return (
    <Part name="<Stat>" drawing={drawing} edge="rounded-xl">
      <div className="rounded-xl bg-sunken px-3 py-2">
        <p className="text-sm text-soft">{label}</p>
        <p
          key={beat || 'still'}
          className={`truncate font-semibold tabular-nums ${beat ? 'animate-[glow_1.2s_ease-out]' : ''}`}
        >
          {value}
        </p>
      </div>
    </Part>
  )
}

/** A value in the drawing's response that ticks in, in the accent, when it has just changed. */
function Beat({ on, children }: { on: number; children: ReactNode }) {
  return (
    <span key={on} className={`inline-block ${on ? 'tick text-accent' : ''}`}>
      {children}
    </span>
  )
}
