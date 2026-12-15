import { useEffect, useRef, useState } from 'react'
import { email, repo } from '../content'
import { Button, ButtonLink } from '../storybook/tokens/Button/Button'
import { Icon } from '../storybook/tokens/Icon/Icon'
import { IconButton } from '../storybook/tokens/IconButton/IconButton'
import { showToast } from '../toast'
import { ShowTokens } from './TokenView'

const LINES = [
  ["Let's", 'build'],
  ['something', 'together'],
]
const LIGHT = 300
const HEAVY = 860
/** How far from the pointer a letter still feels it, in pixels. */
const REACH = 200
/** How far outside the words the lens starts to fade in. */
const APPROACH = 110

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-line bg-sunken">
      <div className="page pt-20 pb-8 md:pt-28">
        <Wordmark />
          <div className="mt-12 grid items-end gap-x-16 gap-y-12 md:mt-16 lg:grid-cols-[1fr_26rem]">
            <Contact />
            <div>
            <p className="text-lg text-pretty text-soft">
              This footer is built from my storybook too. Show the tokens to see which parts, here
              and on the rest of the page.
            </p>
            <div className="mt-4">
              <ShowTokens variant="secondary" size="small" />
            </div>
          </div>
        </div>
        <div className="mt-16 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-line pt-6 pr-16 text-soft md:mt-24 md:pr-20">
          <p>
            Johannes Pedersen, Aarhus. <LocalTime />
          </p>
          <nav aria-label="Footer" className="-mr-4 flex flex-wrap items-center">
            <ButtonLink to="/projects" variant="quiet" size="small">
              Projects & skills
            </ButtonLink>
            <ButtonLink to="/about" variant="quiet" size="small">
              About
            </ButtonLink>
            <IconButton href={repo} icon="github" label="See the code on GitHub" size="small" />
          </nav>
        </div>
      </div>
    </footer>
  )
}

/**
 * Big, thin type that grows heavier where the pointer is, like a lens moving over it.
 * Lexend is a variable font, so every weight in between exists. On touch screens it sweeps once.
 */
function Wordmark() {
  const box = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const heading = box.current!
    const footer = heading.closest('footer')!
    const letters = [...heading.querySelectorAll<HTMLElement>('[data-letter]')]
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const weights = letters.map(() => LIGHT)
    let pointer: { x: number; y: number; strength: number } | null = null
    let frame = 0

    const step = () => {
      // Letters change width with their weight, so they are measured every time
      const centres = letters.map((letter) => {
        const { left, top, width, height } = letter.getBoundingClientRect()
        return { x: left + width / 2, y: top + height / 2 }
      })
      let moving = false
      letters.forEach((letter, i) => {
        const near = pointer
          ? pointer.strength *
            Math.exp(-((centres[i].x - pointer.x) ** 2 + ((centres[i].y - pointer.y) * 2.2) ** 2) / REACH ** 2)
          : 0
        const target = LIGHT + (HEAVY - LIGHT) * near
        const weight = weights[i] + (target - weights[i]) * 0.14
        if (Math.abs(weight - target) > 0.5) moving = true
        weights[i] = weight
        letter.style.fontWeight = weight.toFixed(0)
        letter.style.setProperty('--heat', String(((weight - LIGHT) / (HEAVY - LIGHT)) ** 2))
      })
      frame = moving ? requestAnimationFrame(step) : 0
    }
    const aim = (to: typeof pointer) => {
      pointer = to
      if (!frame) frame = requestAnimationFrame(step)
    }

    let sweep = 0
    const lines = [...heading.children]
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      // Full strength over the words, and none a little way off, whichever side it comes from
      const away = Math.min(
        ...lines.map((line) => {
          const { left, right, top, bottom } = line.getBoundingClientRect()
          const x = Math.max(left - e.clientX, 0, e.clientX - right)
          const y = Math.max(top - e.clientY, 0, e.clientY - bottom)
          return Math.hypot(x, y)
        }),
      )
      const near = Math.max(0, 1 - away / APPROACH)
      cancelAnimationFrame(sweep)
      aim(near ? { x: e.clientX, y: e.clientY, strength: near * near * (3 - 2 * near) } : null)
    }
    const onLeave = () => aim(null)
    footer.addEventListener('pointermove', onMove)
    footer.addEventListener('pointerleave', onLeave)

    // The first time it comes into view, a lens passes over it by itself
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || pointer) return
        observer.disconnect()
        const { left, right, top, height } = heading.getBoundingClientRect()
        const start = performance.now()
        const pass = (now: number) => {
          const part = Math.min(1, (now - start) / 2200)
          const eased = part < 0.5 ? 2 * part * part : 1 - (2 - 2 * part) ** 2 / 2
          aim({
            strength: 1,
            x: left - REACH + (right - left + REACH * 2) * eased,
            // From the first line down to the last
            y: top + height * (0.25 + 0.5 * eased),
          })
          if (part < 1) sweep = requestAnimationFrame(pass)
          else aim(null)
        }
        sweep = requestAnimationFrame(pass)
      },
      { threshold: 0.7 },
    )
    observer.observe(heading)

    return () => {
      footer.removeEventListener('pointermove', onMove)
      footer.removeEventListener('pointerleave', onLeave)
      observer.disconnect()
      cancelAnimationFrame(frame)
      cancelAnimationFrame(sweep)
    }
  }, [])

  return (
    <h2
      ref={box}
      aria-label="Let's build something together"
      className="text-[clamp(2.4rem,9.4vw,8.75rem)] leading-[0.92] font-light tracking-[-0.045em] select-none"
    >
      {LINES.map((words, line) => (
        <span key={line} aria-hidden className="flex w-fit max-w-full flex-wrap gap-x-[0.24em]">
          {words.map((word) => (
            <span key={word} className="whitespace-nowrap">
              {[...word].map((letter, i) => (
                <span
                  key={i}
                  data-letter
                  className="[color:color-mix(in_oklab,var(--accent)_calc(var(--heat,0)*100%),var(--text))]"
                >
                  {letter}
                </span>
              ))}
            </span>
          ))}
        </span>
      ))}
    </h2>
  )
}

function Contact() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email)
    } catch {
      // Without access to the clipboard, the address is still there to select
      showToast({ key: 'copy', tone: 'error', message: "Couldn't copy it. Select the address and copy it from there." })
      return
    }
    showToast({ key: 'copy', tone: 'success', message: 'The address is copied.', duration: 3 })
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }
  return (
    <div>
      <p className="text-lg text-soft">Got an idea, or just want to say hi? Send me an email.</p>
      <a
        href={`mailto:${email}`}
        className="group/act mt-2 inline-flex items-center gap-[0.4em] text-[clamp(1.2rem,2.6vw,2.25rem)] tracking-tight break-all transition-colors duration-200 hover:text-accent"
      >
        <Icon name="mail" className="size-[0.95em] shrink-0" />
        {email}
      </a>
      <div className="mt-6 flex flex-wrap gap-3">
        <ButtonLink to={`mailto:${email}`} iconAfter="mail">
          Send an email
        </ButtonLink>
        <Button variant="secondary" status={copied ? 'done' : 'idle'} onClick={copy}>
          Copy the address
        </Button>
      </div>
    </div>
  )
}

/** The time where I am, so you know whether to expect an answer tonight. */
function LocalTime() {
  const read = () =>
    new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Europe/Copenhagen',
    }).format(new Date())
  const [time, setTime] = useState(read)
  useEffect(() => {
    const timer = setInterval(() => setTime(read()), 10_000)
    return () => clearInterval(timer)
  }, [])
  return (
    <span>
      It's <time className="tabular-nums">{time}</time> here.
    </span>
  )
}
