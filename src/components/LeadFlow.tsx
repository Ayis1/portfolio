import { useInView } from 'motion/react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Button } from '../storybook/tokens/Button/Button'
import { Card } from '../storybook/tokens/Card/Card'
import { Icon } from '../storybook/tokens/Icon/Icon'

/*
 * Leads from four countries. Each partner's form writes a person the local way: their own kind
 * of personal number, phone numbers and amounts as people there write them. Nodus turns every one
 * into the same JSON for the client. All of it is made up, and a new lead is made for every send.
 */
const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)]
const digits = (n: number) => Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join('')
const birthday = () => {
  const day = String(1 + Math.floor(Math.random() * 28)).padStart(2, '0')
  const month = String(1 + Math.floor(Math.random() * 12)).padStart(2, '0')
  const year = String(1960 + Math.floor(Math.random() * 45))
  return { day, month, year, yy: year.slice(2) }
}

type Country = {
  locale: string
  currency: string
  /** The personal number, written the local way on the form, and as the JSON has it. */
  person: () => { shown: string; sent: string }
  /** A local phone number, as the form shows it, and the same in international form. */
  phone: () => { shown: string; sent: string }
  firsts: string[]
  lasts: string[]
  amounts: number[]
}

const countries: Country[] = [
  {
    locale: 'da-DK',
    currency: 'DKK',
    person: () => {
      const b = birthday()
      const tail = digits(4)
      return { shown: `${b.day}${b.month}${b.yy}-${tail}`, sent: `${b.day}${b.month}${b.yy}${tail}` }
    },
    phone: () => {
      const n = pick(['2', '3', '4', '5', '6', '7', '8', '9']) + digits(7)
      return { shown: n.replace(/(\d{2})(?=\d)/g, '$1 '), sent: `+45${n}` }
    },
    firsts: ['Sam', 'Freja', 'Mads', 'Ida'],
    lasts: ['Holm', 'Lund', 'Kjær', 'Bach'],
    amounts: [25000, 50000, 120000],
  },
  {
    locale: 'sv-SE',
    currency: 'SEK',
    person: () => {
      const b = birthday()
      const tail = digits(4)
      return { shown: `${b.year}${b.month}${b.day}-${tail}`, sent: `${b.year}${b.month}${b.day}${tail}` }
    },
    phone: () => {
      const n = pick(['70', '72', '73', '76']) + digits(7)
      return { shown: `0${n.slice(0, 2)} ${n.slice(2, 5)} ${n.slice(5, 7)} ${n.slice(7)}`, sent: `+46${n}` }
    },
    firsts: ['Elin', 'Oskar', 'Maja', 'Linus'],
    lasts: ['Berg', 'Ek', 'Lindqvist', 'Norén'],
    amounts: [40000, 90000, 150000],
  },
  {
    locale: 'nb-NO',
    currency: 'NOK',
    person: () => {
      const b = birthday()
      const tail = digits(5)
      return { shown: `${b.day}${b.month}${b.yy} ${tail}`, sent: `${b.day}${b.month}${b.yy}${tail}` }
    },
    phone: () => {
      const n = pick(['4', '9']) + digits(7)
      return { shown: `${n.slice(0, 3)} ${n.slice(3, 5)} ${n.slice(5)}`, sent: `+47${n}` }
    },
    firsts: ['Nora', 'Henrik', 'Ingrid', 'Even'],
    lasts: ['Dahl', 'Strand', 'Moe', 'Bakken'],
    amounts: [30000, 75000, 200000],
  },
  {
    locale: 'fi-FI',
    currency: 'EUR',
    person: () => {
      const b = birthday()
      const id = `${b.day}${b.month}${b.yy}-${digits(3)}${pick(['A', 'C', 'F', 'H', 'K', 'N'])}`
      return { shown: id, sent: id }
    },
    phone: () => {
      const n = pick(['40', '44', '50']) + digits(7)
      return { shown: `0${n.slice(0, 2)} ${n.slice(2, 5)} ${n.slice(5)}`, sent: `+358${n}` }
    },
    firsts: ['Mika', 'Aino', 'Eero', 'Venla'],
    lasts: ['Laine', 'Koski', 'Salo', 'Heikkinen'],
    amounts: [3000, 8000, 15000],
  },
]

type Lead = {
  /** The form, as the partner's site shows it. */
  form: [label: string, value: string][]
  /** The same lead, as Nodus sends it on. */
  lines: string[]
  /** The same form with a mistake in it, for the leads Nodus stops. */
  tooMuch: string
  shortPhone: string
  offer: string
}

function makeLead(): Lead {
  const country = pick(countries)
  const first = pick(country.firsts)
  const last = pick(country.lasts)
  const person = country.person()
  const phone = country.phone()
  const amount = pick(country.amounts)
  const money = (n: number) =>
    new Intl.NumberFormat(country.locale, {
      style: 'currency',
      currency: country.currency,
      maximumFractionDigits: 0,
    }).format(n)
  return {
    form: [
      ['Name', `${first} ${last}`],
      ['SSN', person.shown],
      ['Phone', phone.shown],
      ['Amount', money(amount)],
      ['Wants', 'Loan offer'],
    ],
    lines: [
      `"first_name": "${first}"`,
      `"last_name": "${last}"`,
      `"ssn": "${person.sent}"`,
      `"phone": "${phone.sent}"`,
      `"amount": ${amount}`,
      `"currency": "${country.currency}"`,
      '"product": "loan"',
    ],
    tooMuch: money(amount * 20),
    shortPhone: phone.shown.slice(0, -1),
    offer: `offers.example/${Math.floor(Math.random() * 0xffff).toString(16).padStart(4, '0')}`,
  }
}

const client = { name: 'Loan provider' }
/** The number of lines of JSON, the same for every lead. */
const ROWS = 7
/** Which row of the form each line of JSON comes from: the name is split in two, and the amount
 * gives both the number and its currency. */
const from = [0, 0, 1, 2, 3, 3, 4]
const PHONE = 2
const AMOUNT = 3
/** The client turns a lead down on the person's personal number: this line of JSON. */
const SSN = 2


/*
 * What can become of a lead. The client approves it, and sends back a link to its offer, or
 * declines it. Some never reach the client, as Nodus checks every lead against the client's rules
 * first: it stops one it has had before, one that asks for more than the client lends, and one
 * with a phone number the client won't take. The partner's form should not have let those through.
 * Either way the partner gets an answer, to pass on. Whether to take an offer is up to the user.
 */
type Outcome = 'offer' | 'declined' | 'duplicate' | 'amount' | 'phone'
const outcomes: Record<
  Outcome,
  {
    answer: string
    result: string
    decision?: string
    /** For the leads Nodus stops: why, and the row of the form that is wrong, written as sent. */
    flag?: string
    wrong?: { row: number; value: (lead: Lead) => string }
  }
> = {
  offer: {
    decision: 'Approved',
    answer: '',
    result: 'The loan provider approves it and sends back a link to its offer. The partner shows it to the user, who decides whether to take it.',
  },
  declined: {
    decision: 'Declined',
    answer: 'Declined',
    result: "The loan provider checks the applicant's personal number and declines. Nodus passes the answer back, and the partner lets the user know.",
  },
  duplicate: {
    flag: 'Seen before',
    answer: 'Duplicate',
    result: "This loan provider doesn't accept duplicates, and Nodus has seen this lead before, so it goes no further. The partner is told why.",
  },
  amount: {
    flag: 'Over the limit',
    wrong: { row: AMOUNT, value: (lead) => lead.tooMuch },
    answer: 'Invalid amount',
    result: "The amount is more than this loan provider lends, which the partner's form shouldn't have allowed. Nodus stops it and tells the partner why.",
  },
  phone: {
    flag: 'Invalid phone',
    wrong: { row: PHONE, value: (lead) => lead.shortPhone },
    answer: 'Invalid phone',
    result: "The phone number is one digit short. Nodus checks every lead against the loan provider's rules, so it rejects this one before it is sent and tells the partner why.",
  },
}
/** The leads Nodus stops itself, so the client never sees them. */
const isStopped = (outcome: Outcome) => Boolean(outcomes[outcome].flag)

/*
 * One timeline for every dot, in ms from the moment a lead is sent. The rows set off one after
 * another, and none goes on before the last one is inside Nodus. Then the lines leave together,
 * a moment apart, and land in the client's system. The answer goes back as one dot.
 */
const FORM_ROWS = 5
const STAGGER = 90
const IN = 550
const OUT = 550
/** Every row is inside Nodus. */
const ALL_IN = (FORM_ROWS - 1) * STAGGER + IN
const leaves = (line: number) => ALL_IN + 200 + line * 45
const lands = (line: number) => leaves(line) + OUT
/** When the client has decided, and when Nodus has stopped a lead it won't pass on. */
const DECIDED = lands(ROWS - 1) + 300
const CAUGHT = ALL_IN + 150
/** The answer on its way back to the partner: from the client, or from inside Nodus. */
const BACK_FAR = 1100
const BACK_NEAR = 600
const backs = (stopped: boolean) => (stopped ? CAUGHT : DECIDED) + 200
const answers = (stopped: boolean) => backs(stopped) + (stopped ? BACK_NEAR : BACK_FAR)

/** Follows one lead from a partner's form, through an integration, to the client and back. */
export function LeadFlow() {
  const [run, setRun] = useState(0)
  // How many lines of JSON have landed, whether the lead is decided, and whether the answer is back
  const [landed, setLanded] = useState(0)
  const [decided, setDecided] = useState(false)
  const [answered, setAnswered] = useState(false)
  // The first lead gets an offer. After that it is a roll, but never more than two offers in a row.
  const [outcome, setOutcome] = useState<Outcome>('offer')
  const [lead, setLead] = useState(makeLead)
  // The button hops now and then once a lead has its answer, until it has been pressed a few times
  const [presses, setPresses] = useState(0)
  // A lead on its way: no other can be sent until it has its answer
  const [busy, setBusy] = useState(false)
  const running = useRef(false)
  const sent = useRef(false)
  const offers = useRef(0)
  const timers = useRef<number[]>([])
  const box = useRef<HTMLDivElement>(null)
  const seen = useInView(box, { once: true, amount: 0.6 })

  const stop = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    running.current = false
    sent.current = false
  }
  const done = () => {
    running.current = false
    setBusy(false)
    setAnswered(true)
  }
  const send = useCallback(() => {
    if (running.current) return
    running.current = true
    sent.current = true
    setBusy(true)
    const roll = Math.random()
    const next: Outcome =
      offers.current === 0 || (offers.current < 2 && roll < 0.4)
        ? 'offer'
        : roll < 0.6
          ? 'declined'
          : roll < 0.75
            ? 'duplicate'
            : roll < 0.88
              ? 'amount'
              : 'phone'
    offers.current = next === 'offer' ? offers.current + 1 : 0
    setOutcome(next)
    setLead(makeLead())
    setLanded(0)
    setDecided(false)
    setAnswered(false)
    const through = !isStopped(next)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (through) setLanded(ROWS)
      setDecided(true)
      return done()
    }
    setRun((n) => n + 1)
    // Through to the client line by line, then the answer goes back. A stopped lead turns at Nodus.
    timers.current = [
      ...(through ? from.map((_, i) => window.setTimeout(() => setLanded(i + 1), lands(i))) : []),
      window.setTimeout(() => setDecided(true), through ? DECIDED : CAUGHT),
      window.setTimeout(done, answers(!through)),
    ]
  }, [])

  useEffect(() => {
    // Only the first time it comes into view, and not if a lead was already sent by hand
    if (seen && !sent.current) send()
    return stop
  }, [seen, send])

  const what = outcomes[outcome]
  const declined = decided && outcome === 'declined'

  return (
    <Card ref={box} className="@container p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="text-lg">
          A lead for a <span className="font-semibold">{client.name.toLowerCase()}</span>
        </p>
        <Button
          variant="secondary"
          size="small"
          status={busy ? 'loading' : 'idle'}
          onClick={() => {
            setPresses((n) => n + 1)
            send()
          }}
          className={answered && presses < 3 ? 'lead-nudge' : ''}
        >
          Send a lead
        </Button>
      </div>

      <div className="mt-5 grid grid-cols-1 @2xl:grid-cols-[1fr_10rem_1.2fr]">
        {/* A row fewer than the JSON. Centred, both sets of rows centre on Nodus. */}
        {/* Both boxes lie over the wires, so a dot slides in under one, and out from under the other */}
        <section className="relative z-20 min-w-0 rounded-2xl bg-sunken px-4 pb-1 @2xl:self-center">
          <Head title="Partner's site" />
          <dl>
            {lead.form.map(([label, value], row) => (
              <div
                key={row}
                data-from
                className="flex h-13 items-center justify-between gap-4 border-t border-line"
              >
                <dt className="text-soft">{label}</dt>
                {what.wrong?.row === row ? (
                  <dd
                    className={`truncate font-medium transition-colors duration-300 ${decided ? 'text-bad' : ''}`}
                  >
                    {what.wrong.value(lead)}
                  </dd>
                ) : (
                  <dd className="truncate font-medium">{value}</dd>
                )}
              </div>
            ))}
            {/* What comes back, for the partner to pass on to the user */}
            <div
              data-answer
              className="flex h-13 items-center justify-between gap-4 border-t border-line"
            >
              <dt className="text-soft">Answer</dt>
              <dd
                key={answered ? outcome : 'waiting'}
                className={`truncate font-medium transition duration-300 ease-bounce starting:scale-90 starting:opacity-0 ${
                  !answered ? 'text-soft' : outcome === 'offer' ? 'text-accent underline decoration-accent/40 underline-offset-4' : 'text-bad'
                }`}
              >
                {answered ? (outcome === 'offer' ? lead.offer : what.answer) : run > 0 ? 'Waiting' : ''}
              </dd>
            </div>
          </dl>
        </section>

        <Wires
          run={run}
          landed={landed}
          bad={declined ? SSN : -1}
          flag={what.flag}
          blame={what.wrong ? what.wrong.row : -1}
          decided={decided}
          answered={answered}
          stopped={isStopped(outcome)}
          good={outcome === 'offer'}
        />

        <section className="relative z-20 min-w-0 rounded-2xl bg-sunken px-4 pb-1">
          <Head
            title="Client's system"
            note={decided ? what.decision : undefined}
            bad={outcome === 'declined'}
          />
          {lead.lines.map((line, i) => (
            <div
              key={i}
              data-to
              className="relative flex h-13 items-center border-t border-line font-mono text-sm whitespace-nowrap"
            >
              <span
                aria-hidden
                className={`absolute h-2 w-1/2 rounded-full bg-line transition-opacity duration-200 ${landed > i ? 'opacity-0' : ''}`}
              />
              <span
                className={`transition duration-300 ease-out ${landed > i ? '' : '-translate-x-2 opacity-0'} ${declined && i === SSN ? 'text-bad' : ''}`}
              >
                {line}
              </span>
            </div>
          ))}
        </section>
      </div>

      <p aria-live="polite" className="mt-4 min-h-12 text-pretty text-soft @2xl:min-h-6">
        {decided ? what.result : 'Nodus turns the form into the JSON that this client expects.'}
      </p>
    </Card>
  )
}

type HeadProps = { title: string; note?: string; bad?: boolean }

/** A box's title, and the decision it has made, once it has made one. */
function Head({ title, note, bad }: HeadProps) {
  return (
    <div className="flex h-12 items-center justify-between gap-3">
      <h6 className="truncate font-medium">{title}</h6>
      {note && (
        <span
          key={note}
          className={`flex items-center gap-1 transition duration-300 ease-bounce starting:scale-75 starting:opacity-0 ${bad ? 'text-bad' : 'text-accent'}`}
        >
          <Icon name={bad ? 'close' : 'check'} strokeWidth={3} className="size-4.5" />
          <span className="@max-3xs:sr-only">{note}</span>
        </span>
      )}
    </div>
  )
}

/**
 * Each row of the form has one wire into the middle of Nodus, and each line of JSON one wire out
 * of it. Where a row becomes two lines, the split happens inside Nodus, out of sight.
 */
type Wire = { d: string; at: number }

type WiresProps = {
  run: number
  landed: number
  /** The line of JSON the client turned a lead down for, or -1. */
  bad: number
  /** Why Nodus stops a lead, shown under it once it has. */
  flag?: string
  /** The row of the form that was wrong with a stopped lead, or -1. */
  blame: number
  decided: boolean
  answered: boolean
  /** A lead Nodus stops: its rows go into Nodus and no further, and the answer comes from there. */
  stopped: boolean
  /** Whether the answer is an offer, or a no. */
  good: boolean
}

type Ways = {
  ins: Wire[]
  outs: Wire[]
  /** From Nodus to the partner's answer, and the answer's two ways back: from the client, or from Nodus. */
  answer: string
  far: string
  near: string
}

/** How far a wire goes in under a box, so a dot slides out of sight instead of stopping at its edge. */
const UNDER = 28

function Wires({ run, landed, bad, flag, blame, decided, answered, stopped, good }: WiresProps) {
  const area = useRef<HTMLDivElement>(null)
  const pill = useRef<HTMLSpanElement>(null)
  const [ways, setWays] = useState<Ways | null>(null)

  useLayoutEffect(() => {
    const measure = () => {
      // The card it sits in. Found from here, since a parent's ref is not set yet when this first runs
      const card = area.current?.closest('[data-part=card]')
      const middle = area.current?.getBoundingClientRect()
      const node = pill.current?.getBoundingClientRect()
      const answer = card?.querySelector('[data-answer]')?.getBoundingClientRect()
      if (!card || !middle || !node || !answer) return
      const rows = [...card.querySelectorAll('[data-from]')].map((row) => row.getBoundingClientRect())
      const lines = [...card.querySelectorAll('[data-to]')].map((row) => row.getBoundingClientRect())
      const beside = rows[0].right <= middle.left + 1
      // Where the wires meet Nodus: a little apart, so they don't merge into one, and close enough
      // that a dot waiting at the outermost is still hidden behind it
      const spread = (i: number, of: number) => (i - (of - 1) / 2) * (beside ? 4 : 9)
      const centre = (r: DOMRect) => r.top + r.height / 2 - middle.top

      if (beside) {
        const a = node.left - middle.left
        const b = node.right - middle.left
        const c = (a + b) / 2
        const w = middle.width
        const yN = centre(node)
        // The answer has a way of its own, below the rows, as the answer is below them too
        const yR = yN + 14
        const yA = centre(answer)
        const yC = centre(lines[Math.floor(lines.length / 2)])
        const home = `L${a} ${yR} C${a / 2} ${yR} ${a / 2} ${yA} 0 ${yA} L${-UNDER} ${yA}`
        setWays({
          ins: rows.map((row, i) => {
            const y0 = centre(row)
            const y1 = yN + spread(i, rows.length)
            return { at: i, d: `M${-UNDER} ${y0} L0 ${y0} C${a / 2} ${y0} ${a / 2} ${y1} ${a} ${y1} L${c} ${y1}` }
          }),
          outs: lines.map((line, i) => {
            const y1 = yN + spread(i, lines.length)
            const y2 = centre(line)
            return { at: i, d: `M${c} ${y1} L${b} ${y1} C${(b + w) / 2} ${y1} ${(b + w) / 2} ${y2} ${w} ${y2} L${w + UNDER} ${y2}` }
          }),
          answer: `M${c} ${yR} ${home}`,
          far: `M${w + UNDER} ${yC} L${w} ${yC} C${(b + w) / 2} ${yC} ${(b + w) / 2} ${yN} ${b} ${yN} L${c} ${yN} L${c} ${yR} ${home}`,
          near: `M${c} ${yR} ${home}`,
        })
        return
      }

      // Stacked: the form is above and the JSON below, so the wires run down. The answer has the
      // last of six places along the form's edge, by its value, so it doesn't share a wire's.
      const a = node.top - middle.top
      const b = node.bottom - middle.top
      const c = (a + b) / 2
      const h = middle.height
      const xN = node.left + node.width / 2 - middle.left
      const place = (i: number, of: number) => ((i + 0.5) / of) * middle.width
      const xR = xN + 26
      const xA = place(rows.length, rows.length + 1)
      const home = `L${xR} ${a} C${xR} ${a / 2} ${xA} ${a / 2} ${xA} 0 L${xA} ${-UNDER}`
      setWays({
        ins: rows.map((_, i) => {
          const x0 = place(i, rows.length + 1)
          const x1 = xN + spread(i, rows.length)
          return { at: i, d: `M${x0} ${-UNDER} L${x0} 0 C${x0} ${a / 2} ${x1} ${a / 2} ${x1} ${a} L${x1} ${c}` }
        }),
        outs: lines.map((_, i) => {
          const x1 = xN + spread(i, lines.length)
          const x2 = place(i, lines.length)
          return { at: i, d: `M${x1} ${c} L${x1} ${b} C${x1} ${(b + h) / 2} ${x2} ${(b + h) / 2} ${x2} ${h} L${x2} ${h + UNDER}` }
        }),
        answer: `M${xR} ${c} ${home}`,
        far: `M${middle.width / 2} ${h + UNDER} L${middle.width / 2} ${h} C${middle.width / 2} ${(b + h) / 2} ${xN} ${(b + h) / 2} ${xN} ${b} L${xN} ${c} L${xR} ${c} ${home}`,
        near: `M${xR} ${c} ${home}`,
      })
    }
    measure()
    const observer = new ResizeObserver(measure)
    const card = area.current?.closest('[data-part=card]')
    if (card) observer.observe(card)
    return () => observer.disconnect()
  }, [])

  const caught = stopped && decided
  // A wire keeps its colour once a lead has gone along it, so the way each field went stays visible
  const lit = (on: boolean, wrong: boolean) =>
    `transition-[stroke] duration-500 ${wrong ? 'stroke-bad/70' : on ? 'stroke-accent/45' : 'stroke-line'}`
  const fromSsn = from[bad]

  return (
    <div ref={area} aria-hidden className="relative h-36 @2xl:h-auto">
      <svg className="absolute inset-0 size-full overflow-visible" fill="none" strokeWidth={2} strokeLinecap="round">
        {ways?.ins.map(({ d, at }) => (
          <path key={`in-${at}`} d={d} className={lit(landed > 0, (decided && at === blame) || (bad >= 0 && at === fromSsn))} />
        ))}
        {ways?.outs.map(({ d, at }) => (
          <path key={`out-${at}`} d={d} className={lit(landed > at, at === bad)} />
        ))}
        {ways && <path d={ways.answer} className={lit(answered, answered && !good)} />}
      </svg>
      {run > 0 && ways && (
        <>
          {ways.ins.map(({ d, at }) => (
            <Dot key={`${run}-in-${at}`} path={d} delay={at * STAGGER} duration={IN} easing={glide} />
          ))}
          {!stopped &&
            ways.outs.map(({ d, at }) => (
              <Dot key={`${run}-out-${at}`} path={d} delay={leaves(at)} duration={OUT} easing={onward} />
            ))}
          <Dot
            key={`${run}-back`}
            path={stopped ? ways.near : ways.far}
            delay={backs(stopped)}
            duration={stopped ? BACK_NEAR : BACK_FAR}
            easing={stopped ? onward : 'cubic-bezier(0.4, 0, 0.6, 1)'}
            tone={good ? 'bg-accent' : 'bg-bad'}
          />
        </>
      )}
      <span
        ref={pill}
        className={`absolute top-1/2 left-1/2 z-10 flex h-11 -translate-1/2 items-center rounded-xl px-4 font-semibold tracking-tight text-canvas transition-colors duration-300 @2xl:top-[calc(50%+1.375rem)] ${caught ? 'lead-shake bg-bad' : 'bg-text'}`}
      >
        Nodus
        {/* What it caught, under it. Its background keeps it clear of the wires behind it. */}
        <span
          className={`absolute top-full left-1/2 mt-1.5 flex -translate-x-1/2 items-center gap-1 rounded-md bg-surface px-1.5 py-0.5 text-sm font-medium whitespace-nowrap text-bad transition duration-300 ease-bounce ${caught ? '' : 'scale-75 opacity-0'}`}
        >
          <Icon name="close" strokeWidth={3} className="size-4" />
          {flag ?? ''}
        </span>
      </span>
    </div>
  )
}

/** Off at once, and slowing down where it ends, behind Nodus. */
const glide = 'cubic-bezier(0.3, 0.6, 0.3, 1)'
/** Off gently from behind Nodus, and still at speed where it slides in under a box. */
const onward = 'cubic-bezier(0.45, 0, 0.85, 0.7)'

type DotProps = { path: string; delay: number; duration: number; easing: string; tone?: string }

/**
 * A dot along one wire, from end to end. Its ends are under a box or behind Nodus, so it comes
 * out of one and goes into the other without stopping on the way, and never needs to fade.
 */
function Dot({ path, delay, duration, easing, tone = 'bg-accent' }: DotProps) {
  const ball = useRef<HTMLSpanElement>(null)
  // Once per dot, which is once per send. When the wires are measured again mid-run, as the card
  // changes height, the dot carries on along the new path instead of starting over.
  const timing = useRef({ delay, duration, easing })
  useLayoutEffect(() => {
    const motion = ball.current!.animate(
      [{ offsetDistance: '0%' }, { offsetDistance: '100%' }],
      { ...timing.current, fill: 'both' },
    )
    return () => motion.cancel()
  }, [])
  return (
    <span
      ref={ball}
      style={{ offsetPath: `path('${path}')` }}
      className={`absolute top-0 left-0 size-3 rounded-full [offset-rotate:0deg] ${tone}`}
    />
  )
}
