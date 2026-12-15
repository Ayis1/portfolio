import { motion, useScroll, useSpring } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { LeadFlow } from '../components/LeadFlow'
import { TrackedBrand } from '../components/TrackedBrand'
import { adtraction, earlierWork, education } from '../content'
import { ButtonLink } from '../storybook/tokens/Button'
import { Card } from '../storybook/tokens/Card'
import { Entry } from '../storybook/tokens/Entry'
import { Heading } from '../storybook/tokens/Heading'
import { PageTitle } from './Pages'
import { Point } from '../storybook/tokens/Point'

export function About() {
  return (
    <>
      <PageTitle>About</PageTitle>
      <div className="page grid items-center gap-x-16 gap-y-10 pt-12 md:pt-16 lg:grid-cols-[1.1fr_1fr]">
        <Heading
          size="display"
          intro="Most of my best work has happened next to a designer. I like the moment a drawing turns into something you can click, and I know which details are worth the extra hour, and which are not."
        >
          I care how it looks and how it works
        </Heading>
        <TrackedBrand />
      </div>
      <div className="page grid gap-x-16 gap-y-10 pt-14 md:grid-cols-2 md:pt-20 lg:grid-cols-[1.1fr_1fr]">
        <Heading
          as="h2"
          size="small"
          intro="I've built APIs, used other people's and connected the two, with plenty of databases along the way. So I can follow a problem all the way down and fix it where it starts."
        >
          What happens after the click
        </Heading>
        <Heading
          as="h2"
          size="small"
          intro="AI writes some of my code, and I read all of it. Getting an answer has become fast, so knowing whether it's a good one is the part I spend my time on."
        >
          AI writes, I read
        </Heading>
      </div>

      <div className="page py-20 md:py-32">
        <Heading>How I got here</Heading>
        <div className="mt-10 grid gap-x-16 gap-y-16 md:mt-14 lg:grid-cols-[2.2fr_1fr]">
          <section aria-labelledby="work">
            <Heading id="work" size="small">
              Work
            </Heading>
            <Timeline
              stops={[
                { key: adtraction.where, content: <Adtraction />, room: 'pb-14' },
                ...earlierWork.map((job) => ({ key: job.where, content: <Entry {...job} /> })),
              ]}
            />
          </section>

          <section aria-labelledby="education" className="self-start lg:sticky lg:top-28">
            <Heading id="education" size="small">
              Education
            </Heading>
            <ol className="mt-7 space-y-10">
              {education.map((entry) => (
                <li key={entry.where}>
                  <Entry {...entry} />
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </>
  )
}

function Adtraction() {
  const { when, where, what, intro, integrations, parts } = adtraction
  return (
    <>
      <Entry size="large" when={when} where={where} what={what} body={intro} />

      <section aria-labelledby="integrations" className="mt-12">
        <Heading as="h5" id="integrations">
          {integrations.title}
        </Heading>
        {integrations.body.map((text) => (
          <p key={text} className="mt-4 max-w-[62ch] text-xl leading-relaxed text-pretty">
            {text}
          </p>
        ))}
        <div className="mt-8">
          <LeadFlow />
        </div>
        {/* One line runs through the numbers: across on wide screens, down on narrow ones */}
        <ol className="mt-8 grid gap-x-8 gap-y-7 md:grid-cols-3">
          {integrations.steps.map(({ title, body }, i) => (
            <li
              key={title}
              className="relative not-last:after:absolute not-last:after:rounded-full not-last:after:bg-accent/30 max-md:not-last:after:top-12 max-md:not-last:after:-bottom-4 max-md:not-last:after:left-[17px] max-md:not-last:after:w-0.5 md:not-last:after:top-[17px] md:not-last:after:-right-5 md:not-last:after:left-12 md:not-last:after:h-0.5"
            >
              <Point as="h6" title={title} mark={i + 1} beside="narrow">
                {body}
              </Point>
            </li>
          ))}
        </ol>
      </section>

      <Heading as="h5" size="small" className="mt-14">
        And the rest of it
      </Heading>
      <Card padded className="mt-5 grid gap-x-10 gap-y-8 md:grid-cols-2">
        {parts.map(({ title, body }) => (
          <Point key={title} as="h6" title={title}>
            {body}
          </Point>
        ))}
      </Card>
      <div className="mt-7 flex flex-wrap gap-3">
        <ButtonLink to="/projects/adtraction-platform">See the platform</ButtonLink>
        <ButtonLink to="/projects/adtraction-website" variant="secondary">
          See the website
        </ButtonLink>
      </div>
    </>
  )
}

/** How far down the window the line has filled to. */
const READ_TO = 0.7

/** The line fills with colour as the page is read. */
type Stop = { key: string; content: ReactNode; room?: string }

/**
 * The line fills as the page is read, down to a line 70% of the way down the window. Each time it
 * reaches a stop, the dot fills with a ripple, and the stop it is at sits on a card that glides
 * along with it.
 */
function Timeline({ stops }: { stops: Stop[] }) {
  const box = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: box,
    offset: [`start ${READ_TO}`, `end ${READ_TO}`],
  })
  const scaleY = useSpring(scrollYProgress, { stiffness: 260, damping: 40 })

  // How many dots the line has passed. Measured where the line itself is, so the two agree.
  const [reached, setReached] = useState(0)
  useEffect(() => {
    const dots = [...box.current!.querySelectorAll<HTMLElement>('[data-stop-dot]')]
    let frame = 0
    const measure = () => {
      frame = 0
      const line = innerHeight * READ_TO
      setReached(dots.filter((dot) => dot.getBoundingClientRect().top + dot.offsetHeight / 2 <= line).length)
    }
    const soon = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    measure()
    addEventListener('scroll', soon, { passive: true })
    addEventListener('resize', soon)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('scroll', soon)
      removeEventListener('resize', soon)
    }
  }, [])

  return (
    <div ref={box} className="relative mt-7 ml-[7px] border-l-2 border-line">
      <motion.span
        aria-hidden
        style={{ scaleY }}
        className="absolute inset-y-0 -left-0.5 w-0.5 origin-top bg-accent"
      />
      <ol>
        {stops.map(({ key, content, room = 'pb-11' }, i) => {
          const here = i === reached - 1
          return (
            <li key={key} aria-current={here ? 'step' : undefined} className={`relative pl-9 last:pb-0 md:pl-11 ${room}`}>
              <Dot reached={i < reached} here={here} />
              {/* On phones the card reaches almost to the edge, so the words keep some room from it */}
              <div className="relative isolate max-md:pr-3">
                {here && (
                  <motion.span
                    aria-hidden
                    layoutId="timeline-here"
                    transition={{ type: 'spring', stiffness: 260, damping: 32 }}
                    style={{ borderRadius: 28 }}
                    className="absolute -inset-y-5 -right-2 -left-5 -z-10 bg-surface shadow-lift ring-1 ring-line md:-inset-x-6 md:-inset-y-6"
                  />
                )}
                {content}
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/** Fills with a ripple when the line reaches it, and keeps a soft ring while it is the stop the line is at. */
function Dot({ reached, here }: { reached: boolean; here: boolean }) {
  return (
    <span
      aria-hidden
      data-stop-dot
      className={`absolute top-1 -left-[9px] size-4 rounded-full border-2 bg-canvas transition-[border-color,box-shadow] duration-300 ${reached ? 'border-accent' : 'border-soft'} ${here ? 'ring-4 ring-accent/20 md:ring-6' : ''}`}
    >
      <motion.span
        initial={false}
        animate={{ scale: reached ? 1 : 0 }}
        transition={{ type: 'spring', stiffness: 500, damping: 22 }}
        className="absolute -inset-0.5 rounded-full bg-accent"
      />
      {reached && (
        <motion.span
          initial={{ scale: 1, opacity: 0.55 }}
          animate={{ scale: 3.2, opacity: 0 }}
          transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
          className="absolute -inset-0.5 rounded-full bg-accent"
        />
      )}
    </span>
  )
}
