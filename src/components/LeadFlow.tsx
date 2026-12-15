import { useInView } from 'motion/react'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { Button } from '../storybook/tokens/Button/Button'
import { Card } from '../storybook/tokens/Card/Card'
import { Icon } from '../storybook/tokens/Icon/Icon'

/* The same person, written the way two different systems want it. All of it is made up. */
const person = { Name: 'Sam Holm', Phone: '12 34 56 78', Town: 'Aarhus' }
const client = {
  name: 'Loan provider',
  wants: 'Loan offer',
  result: 'The loan provider has a possible new customer, and the partner gets an answer.',
  lines: [
    '"applicant": "Holm, Sam"',
    '"tel": "004512345678"',
    '"town": "Aarhus"',
    '"product": "loan"',
  ],
}

const TRAVEL = 1300
const STAGGER = 160
const ROWS = 4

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
      window.setTimeout(() => setLanded(i + 1), TRAVEL + i * STAGGER + (i === ROWS ? 350 : 0)),
    )
  }, [])

  useEffect(() => {
    if (seen) send()
    return stop
  }, [seen, send])

  const form = [...Object.entries(person), ['Wants', client.wants]]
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

      <div className="mt-5 grid grid-cols-1 @2xl:grid-cols-[1fr_8rem_1.15fr]">
        <section className="min-w-0 rounded-2xl bg-sunken px-4 pb-1">
          <Head title="Partner's site" done={done} note="Accepted" />
          <dl>
            {form.map(([label, value]) => (
              <div
                key={label}
                className="flex h-13 items-center justify-between gap-4 border-t border-line"
              >
                <dt className="text-soft">{label}</dt>
                <dd className="truncate font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="relative h-32 @2xl:h-auto">
          {form.map(([label], i) => (
            <span
              key={label}
              aria-hidden
              style={{ '--row': i } as CSSProperties}
              className="absolute inset-y-0 left-[calc(12.5%+var(--row)*25%)] w-0.5 bg-line @2xl:inset-x-0 @2xl:top-[calc(4.625rem+var(--row)*3.25rem)] @2xl:bottom-auto @2xl:left-0 @2xl:h-0.5 @2xl:w-auto"
            >
              {run > 0 && (
                <span
                  key={run}
                  style={{ animationDelay: `${i * STAGGER}ms`, animationDuration: `${TRAVEL}ms` }}
                  className="lead-dot absolute size-3 -translate-1/2 rounded-full bg-accent"
                />
              )}
            </span>
          ))}
          <span className="absolute top-1/2 left-1/2 flex h-12 -translate-1/2 items-center rounded-2xl bg-text px-5 text-lg font-semibold tracking-tight text-canvas @2xl:top-[calc(50%+1.5rem)]">
            Nodus
          </span>
        </div>

        <section className="min-w-0 rounded-2xl bg-sunken px-4 pb-1">
          <Head title="Client's system" done={landed >= ROWS} note="Received" />
          {client.lines.map((line, i) => (
            <div
              key={line}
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
