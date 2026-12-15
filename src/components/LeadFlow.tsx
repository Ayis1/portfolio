import { useInView } from 'motion/react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Button } from '../storybook/tokens/Button/Button'
import { Card } from '../storybook/tokens/Card/Card'
import { Icon } from '../storybook/tokens/Icon/Icon'

/* The same person, written the way two different systems want it. All of it is made up. */
const form = [
  ['Name', 'Sam Holm'],
  ['Phone', '12 34 56 78'],
  ['Amount', '50,000 kr'],
  ['Wants', 'Loan offer'],
]
const client = {
  name: 'Loan provider',
  result: 'The loan provider then either rejects or accepts the application, and the user gets an answer.',
  lines: [
    '"first_name": "Sam"',
    '"last_name": "Holm"',
    '"phone": "+4512345678"',
    '"amount": 50000',
    '"product": "loan"',
  ],
}
/** Which row of the form each line of JSON comes from. The name is split in two. */
const from = [0, 0, 1, 2, 3]

const TRAVEL = 1300
const STAGGER = 160
const ROWS = client.lines.length
/** When each line lands: the rows leave the form one after another. */
const arrival = (line: number) => TRAVEL + from[line] * STAGGER

/** Follows one lead from a partner's form, through an integration, to the client's system. */
export function LeadFlow() {
  const [run, setRun] = useState(0)
  // How many rows have landed. One more than there are rows means that the partner has an answer.
  const [landed, setLanded] = useState(0)
  const timers = useRef<number[]>([])
  const box = useRef<HTMLDivElement>(null)
  const seen = useInView(box, { once: true, amount: 0.6 })

  const stop = () => timers.current.forEach(clearTimeout)
  const send = useCallback(() => {
    stop()
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setLanded(ROWS + 1)
    setLanded(0)
    setRun((n) => n + 1)
    timers.current = Array.from({ length: ROWS + 1 }, (_, i) =>
      window.setTimeout(() => setLanded(i + 1), i === ROWS ? arrival(ROWS - 1) + 350 : arrival(i)),
    )
  }, [])

  useEffect(() => {
    if (seen) send()
    return stop
  }, [seen, send])

  const done = landed > ROWS

  return (
    <Card ref={box} className="@container p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="text-lg">
          A lead for a <span className="font-semibold">{client.name.toLowerCase()}</span>
        </p>
        <Button variant="secondary" size="small" onClick={send}>
          Send a lead
        </Button>
      </div>

      <div className="mt-5 grid grid-cols-1 @2xl:grid-cols-[1fr_10rem_1.2fr]">
        {/* One row fewer than the JSON, so it is shorter. Centred, both sets of rows centre on Nodus. */}
        <section className="min-w-0 rounded-2xl bg-sunken px-4 pb-1 @2xl:self-center">
          <Head title="Partner's site" done={done} note="Accepted" />
          <dl>
            {form.map(([label, value]) => (
              <div
                key={label}
                data-from
                className="flex h-13 items-center justify-between gap-4 border-t border-line"
              >
                <dt className="text-soft">{label}</dt>
                <dd className="truncate font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <Wires run={run} landed={landed} />

        <section className="min-w-0 rounded-2xl bg-sunken px-4 pb-1">
          <Head title="Client's system" done={landed >= ROWS} note="Received" />
          {client.lines.map((line, i) => (
            <div
              key={line}
              data-to
              className="relative flex h-13 items-center border-t border-line font-mono text-sm whitespace-nowrap"
            >
              <span
                aria-hidden
                className={`absolute h-2 w-1/2 rounded-full bg-line transition-opacity duration-200 ${landed > i ? 'opacity-0' : ''}`}
              />
              <span
                className={`transition duration-300 ease-out ${landed > i ? '' : '-translate-x-2 opacity-0'}`}
              >
                {line}
              </span>
            </div>
          ))}
        </section>
      </div>

      <p aria-live="polite" className="mt-4 min-h-12 text-pretty text-soft @2xl:min-h-6">
        {done
          ? client.result
          : 'Nodus turns the form into the JSON that this client expects.'}
      </p>
    </Card>
  )
}

type HeadProps = { title: string; done: boolean; note: string }

function Head({ title, done, note }: HeadProps) {
  return (
    <div className="flex h-12 items-center justify-between gap-3">
      <h6 className="truncate font-medium">{title}</h6>
      <span
        className={`flex items-center gap-1 text-accent transition duration-300 ease-bounce ${done ? '' : 'scale-75 opacity-0'}`}
      >
        <Icon name="check" strokeWidth={3} className="size-4.5" />
        <span className="@max-3xs:sr-only">{note}</span>
      </span>
    </div>
  )
}

type Wire = { d: string; line: number }

/**
 * Curves from each row of the form, gathered into Nodus, and out to the lines they become. They
 * are measured from the rows themselves, so they meet them at any width, side by side or stacked.
 */
function Wires({ run, landed }: { run: number; landed: number }) {
  const area = useRef<HTMLDivElement>(null)
  const pill = useRef<HTMLSpanElement>(null)
  const [wires, setWires] = useState<Wire[]>([])

  useLayoutEffect(() => {
    const measure = () => {
      // The card it sits in. Found from here, since a parent's ref is not set yet when this first runs
      const card = area.current?.closest('[data-part=card]')
      const middle = area.current?.getBoundingClientRect()
      const node = pill.current?.getBoundingClientRect()
      if (!card || !middle || !node) return
      const rows = [...card.querySelectorAll('[data-from]')].map((row) => row.getBoundingClientRect())
      const lines = [...card.querySelectorAll('[data-to]')].map((row) => row.getBoundingClientRect())
      const beside = rows[0].right <= middle.left + 1
      // Where the wires go in and out of Nodus: a little apart, so they don't merge into one
      const spread = (line: number) => (line - (ROWS - 1) / 2) * (beside ? 5 : 9)
      setWires(
        client.lines.map((_, line) => {
          const row = rows[from[line]]
          const to = lines[line]
          if (beside) {
            const y0 = row.top + row.height / 2 - middle.top
            const y1 = node.top + node.height / 2 - middle.top + spread(line)
            const y2 = to.top + to.height / 2 - middle.top
            const a = node.left - middle.left
            const b = node.right - middle.left
            const w = middle.width
            return {
              line,
              d: `M0 ${y0} C${a / 2} ${y0} ${a / 2} ${y1} ${a} ${y1} L${b} ${y1} C${(b + w) / 2} ${y1} ${(b + w) / 2} ${y2} ${w} ${y2}`,
            }
          }
          // Stacked: the form is above and the JSON below, so the wires run down
          const x0 = ((from[line] + 0.5) / rows.length) * middle.width
          const x1 = node.left + node.width / 2 - middle.left + spread(line)
          const x2 = ((line + 0.5) / lines.length) * middle.width
          const a = node.top - middle.top
          const b = node.bottom - middle.top
          const h = middle.height
          return {
            line,
            d: `M${x0} 0 C${x0} ${a / 2} ${x1} ${a / 2} ${x1} ${a} L${x1} ${b} C${x1} ${(b + h) / 2} ${x2} ${(b + h) / 2} ${x2} ${h}`,
          }
        }),
      )
    }
    measure()
    const observer = new ResizeObserver(measure)
    const card = area.current?.closest('[data-part=card]')
    if (card) observer.observe(card)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={area} aria-hidden className="relative h-36 @2xl:h-auto">
      <svg className="absolute inset-0 size-full overflow-visible" fill="none" strokeWidth={2} strokeLinecap="round">
        {wires.map(({ d, line }) => (
          // A wire keeps its colour once its line has arrived, so the way each field went stays visible
          <path
            key={line}
            d={d}
            className={`transition-[stroke] duration-500 ${landed > line ? 'stroke-accent/45' : 'stroke-line'}`}
          />
        ))}
      </svg>
      {run > 0 &&
        wires.map(({ d, line }) => (
          <span
            key={`${run}-${line}`}
            style={{
              offsetPath: `path('${d}')`,
              animationDelay: `${from[line] * STAGGER}ms`,
              animationDuration: `${TRAVEL}ms`,
            }}
            className="lead-dot absolute top-0 left-0 size-3 rounded-full bg-accent"
          />
        ))}
      <span
        ref={pill}
        className="absolute top-1/2 left-1/2 z-10 flex h-10 -translate-1/2 items-center rounded-xl bg-text px-4 font-semibold tracking-tight text-canvas @2xl:top-[calc(50%+1.375rem)]"
      >
        Nodus
      </span>
    </div>
  )
}
