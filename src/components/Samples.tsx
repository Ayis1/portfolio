import { useInView, useReducedMotion } from 'motion/react'
import { useRef, useState, type ReactNode } from 'react'
import { SortableListDemo, steps } from '../storybook/components/SortableList/SortableList.story'
import { SubmenuDemo } from '../storybook/components/Submenu/Submenu.story'
import { ButtonLink } from '../storybook/tokens/Button/Button'
import { ButtonDemo, buttonArgs } from '../storybook/tokens/Button/Button.story'
import { Card } from '../storybook/tokens/Card/Card'
import { Heading } from '../storybook/tokens/Heading/Heading'
import { IconButton } from '../storybook/tokens/IconButton/IconButton'
import { Slider } from '../storybook/tokens/Slider/Slider'
import { ShowTokens } from './TokenView'
import { useTour } from './useTour'

/** Four stories that play by themselves until the visitor takes over. */
export function Samples() {
  const [radius, setRadius] = useState(12)
  const [paused, setPaused] = useState(false)
  const [busy, setBusy] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const cursor = useRef<HTMLDivElement>(null)
  const visible = useInView(stage, { amount: 0.25 })
  const calm = useReducedMotion()
  const playing = visible && !paused && !busy && !calm
  useTour(stage, cursor, playing)

  return (
    <section className="page grid items-center gap-x-16 gap-y-10 pb-20 md:pb-36 lg:grid-cols-[1fr_1.5fr]">
      <div>
        <Heading intro="Every button, card and heading on this site comes from my own storybook. The four here play by themselves until you take over. Show the tokens to see where the rest are used.">
          Samples from my storybook
        </Heading>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink to="/projects#storybook">Open the storybook</ButtonLink>
          <ShowTokens variant="secondary" />
        </div>
      </div>
      <div className="min-w-0">
        <div className="mb-4 flex h-14 items-center gap-3 rounded-full bg-sunken pr-1.5 pl-5">
          <span aria-hidden className="relative size-2.5 shrink-0">
            {playing && (
              <span className="absolute inset-0 animate-ping rounded-full bg-accent [animation-duration:1.6s]" />
            )}
            <span
              className={`absolute inset-0 rounded-full transition-colors duration-300 ${paused ? 'bg-soft' : 'bg-accent'}`}
            />
          </span>
          <p className="min-w-0 flex-1 truncate">
            <strong className="font-medium">Live demo</strong>
            <span className="ml-2 text-soft sm:ml-3">
              {busy
                ? "It's all yours"
                : calm
                  ? 'Try them yourself'
                  : paused
                    ? 'Paused'
                    : 'Jump in any time'}
            </span>
          </p>
          {!calm && (
            <IconButton
              icon={paused ? 'play' : 'pause'}
              label={paused ? 'Play the demo' : 'Pause the demo'}
              variant="outlined"
              round
              onClick={() => setPaused(!paused)}
            />
          )}
        </div>
        <div
          ref={stage}
          onPointerEnter={() => setBusy(true)}
          onPointerLeave={() => setBusy(false)}
          onFocus={() => setBusy(true)}
          onBlur={() => setBusy(false)}
          className="relative isolate grid gap-4 md:grid-cols-2"
        >
          <Sample id="button" name="Button" kind="Token">
            <ButtonDemo args={{ ...buttonArgs, size: 'medium', saves: true }} />
          </Sample>
          <Sample id="slider" name="Slider" kind="Token">
            <div className="w-full max-w-xs">
              {/* What the slider changes, so there is something to see while it moves */}
              <div
                aria-hidden
                style={{ borderRadius: radius }}
                className="mx-auto mb-7 size-24 bg-accent shadow-lift"
              />
              <Slider label="Corner radius" value={radius} onChange={setRadius} max={48} unit="px" />
            </div>
          </Sample>
          <Sample id="submenu" name="Submenu" kind="Component">
            <SubmenuDemo args={{ icons: true, showValues: true, open: 'size' }} />
          </Sample>
          <Sample id="sortable" name="Sortable list" kind="Component">
            {/* By the handle only, so a thumb on a row still scrolls the page */}
            <SortableListDemo
              args={{ numbered: true, handleOnly: true, disabled: false }}
              start={steps.slice(1)}
            />
          </Sample>
          <div
            ref={cursor}
            aria-hidden
            className={`pointer-events-none absolute top-0 left-0 z-20 text-accent transition-opacity duration-300 ${playing ? '' : 'opacity-0'}`}
          >
            <svg viewBox="0 0 24 24" className="size-7 fill-current stroke-surface drop-shadow-md">
              <path strokeWidth="1.8" strokeLinejoin="round" d="M3 2.5 20.5 10l-7.6 2.7L10 20.5z" />
            </svg>
            <span className="absolute top-6 left-5 rounded-full rounded-tl-md bg-accent px-2.5 py-0.5 text-sm font-medium text-on-accent shadow-lift">
              Johannes
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}

type SampleProps = {
  id: string
  name: string
  kind: 'Token' | 'Component'
  children: ReactNode
}

/** A story on a plain stage, with its name and a link to the full version. */
function Sample({ id, name, kind, children }: SampleProps) {
  return (
    <Card as="article" tone="sunken" className="flex min-w-0 flex-col p-2">
      <header className="flex items-center justify-between gap-3 pl-4">
        <h3 className="font-medium">
          {name} <span className="font-normal text-soft">{kind}</span>
        </h3>
        <ButtonLink
          to={`/projects?component=${id}#storybook`}
          variant="quiet"
          size="small"
          iconAfter="next"
          aria-label={`Open the ${name.toLowerCase()} story`}
        >
          Open
        </ButtonLink>
      </header>
      <div
        data-sample={id}
        className="grid flex-1 grid-cols-1 place-items-center px-2 pt-6 pb-8 sm:px-4"
      >
        {children}
      </div>
    </Card>
  )
}
