import { AnimatePresence, motion } from 'motion/react'
import { memo, startTransition, useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useTheme } from '../theme'
import { ChipGroup } from './components/ChipGroup/ChipGroup'
import { Marker } from './Marker'
import { stories, storyGroups } from './stories'
import { Button } from './tokens/Button/Button'
import { Card } from './tokens/Card/Card'
import { Chip } from './tokens/Chip/Chip'
import { Heading } from './tokens/Heading/Heading'
import { Select } from './tokens/Select/Select'
import { Slider } from './tokens/Slider/Slider'
import { Switch } from './tokens/Switch/Switch'
import { TextField } from './tokens/TextField/TextField'
import { showToast } from '../toast'
import type { Control, SetArg, Story, Value } from './types'

export function Storybook() {
  const [params, setParams] = useSearchParams()
  const story = stories.find((s) => s.id === params.get('component')) ?? stories[0]
  const nav = useRef<HTMLElement>(null)

  const select = (id: string) =>
    setParams({ component: id }, { replace: true, preventScrollReset: true })

  // The menu answers at once. The story it opens follows as soon as it is ready, so a big one
  // never holds up the click.
  const [chosen, setChosen] = useState(story.id)
  const [shown, setShown] = useState(story.id)
  if (shown !== story.id) {
    setShown(story.id)
    setChosen(story.id)
  }
  const latest = useRef(select)
  latest.current = select
  const pick = useCallback((id: string) => {
    setChosen(id)
    startTransition(() => latest.current(id))
  }, [])

  // On small screens the list scrolls sideways. Keep the chosen one in view.
  useEffect(() => {
    const item = nav.current?.querySelector<HTMLElement>('[aria-current=true]')
    // Sideways on small screens, and up and down beside the story on large ones
    if (item)
      nav.current?.scrollTo({
        left: item.offsetLeft - 20,
        top: item.offsetTop - nav.current.clientHeight / 2 + item.offsetHeight / 2,
        behavior: 'smooth',
      })
  }, [chosen])

  // "Show the tokens" leaves this alone: in here, every part already has its own story.
  // A set height on large screens, whatever the story. The list and the story each scroll within it.
  return (
    <Card
      data-token-skip
      className="overflow-hidden lg:grid lg:h-[clamp(40rem,calc(100svh-7rem),54rem)] lg:grid-cols-[15rem_1fr] lg:grid-rows-[minmax(0,1fr)]"
    >
      <div className="relative max-lg:contents">
        <motion.nav
          ref={nav}
          layoutScroll
          aria-label="Components"
          className="relative isolate flex gap-1 overflow-x-auto border-line bg-sunken p-3 [scrollbar-width:thin] max-lg:border-b lg:absolute lg:inset-0 lg:flex-col lg:overflow-x-hidden lg:overflow-y-auto lg:overscroll-contain lg:border-r lg:p-4"
        >
          {storyGroups.map(({ title, stories }) => (
            <div key={title} className="flex gap-1 lg:mb-6 lg:flex-col">
              <p className="px-4 pt-1 pb-1.5 text-soft max-lg:sr-only">{title}</p>
              {stories.map(({ id, name }) => (
                <button
                  key={id}
                  type="button"
                  aria-current={id === chosen}
                  onClick={() => pick(id)}
                  // Once picked, the hover look goes at once, so it never covers the marker gliding in.
                  // Only the words fade, as the marker arrives under them.
                  className={`relative rounded-xl px-4 py-2 text-left text-lg whitespace-nowrap duration-150 ease-out ${id === chosen ? 'text-canvas transition-[color] delay-75' : 'transition hover:bg-raised hover:shadow-lift active:scale-[0.98] active:shadow-none'}`}
                >
                  {id === chosen && <Marker id="story" radius={12} />}
                  {name}
                </button>
              ))}
            </div>
          ))}
        </motion.nav>
      </div>
      <Workbench key={story.id} story={story} onSelect={pick} />
    </Card>
  )
}

type WorkbenchProps = { story: Story; onSelect: (id: string) => void }

const Workbench = memo(function Workbench({ story, onSelect }: WorkbenchProps) {
  const names = Object.keys(story.states)
  const [args, setArgs] = useState(story.states[names[0]])
  const [picked, setPicked] = useState(names[0])
  const [run, setRun] = useState(0)
  const [ownDark, setOwnDark] = useState<boolean | null>(null)
  const [phone, setPhone] = useState(false)

  const siteTheme = useTheme()
  // The preview follows the site until the visitor picks a theme for it.
  const dark = ownDark ?? siteTheme === 'dark'

  const set: SetArg = (name, value) => setArgs((a) => ({ ...a, [name]: value }))
  const reset = (name: string) => {
    setArgs(story.states[name])
    setPicked(name)
    setRun((n) => n + 1)
  }

  // A state is selected for as long as the controls still match it.
  const matches = (name: string) =>
    Object.entries(story.states[name]).every(([key, value]) => args[key] === value)
  const selected = names.find(matches)

  return (
    <div className="flex min-w-0 flex-col *:shrink-0 lg:overflow-y-auto lg:[scrollbar-width:thin]">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4 p-5 md:px-8 md:pt-7">
        <div className="max-w-[34rem]">
          <Heading size="small" intro={story.about}>
            {story.name}
          </Heading>
          <Family story={story} onSelect={onSelect} />
        </div>
        <div className="flex gap-6 pt-1.5">
          <div>
            <Switch size="small" label="Dark" checked={dark} onChange={setOwnDark} />
          </div>
          {/* On a phone it is a phone already */}
          <div className="max-sm:hidden">
            <Switch size="small" label="Phone" checked={phone} onChange={setPhone} />
          </div>
        </div>
      </div>

      <ChipGroup
        label="States"
        options={names}
        value={selected}
        onChange={reset}
        oneLine
        className="px-5 pt-1 pb-6 md:px-8"
      />

      <div className="bg-sunken p-3 md:p-5">
        <div
          data-theme={dark ? 'dark' : 'light'}
          className={`mx-auto grid min-h-[34rem] grid-cols-1 place-items-center overflow-x-clip rounded-2xl bg-surface px-4 py-10 text-text transition-[max-width,background-color] duration-500 sm:px-5 ${phone ? 'max-w-[23.5rem]' : 'max-w-[70rem]'}`}
        >
          {/* Remount when a state is picked, so a component's own state starts fresh too */}
          <div key={run} className="grid w-full grid-cols-1 place-items-center">
            {story.render(args, set)}
          </div>
        </div>
      </div>

      <div className="grid gap-8 p-5 md:p-8 xl:grid-cols-2 xl:gap-12">
        <div className="min-w-0">
          <div className="flex h-10 items-center justify-between gap-4">
            <h4 className="text-xl font-semibold tracking-tight">Controls</h4>
            {!matches(picked) && (
              <Button variant="quiet" size="small" className="-mr-4" onClick={() => reset(picked)}>
                Reset
              </Button>
            )}
          </div>
          <div className="mt-3 space-y-5">
            {story.controls.map((control) => (
              <Field
                key={control.name}
                control={control}
                value={args[control.name]}
                onChange={(value) => set(control.name, value)}
              />
            ))}
          </div>
        </div>
        <Code source={story.code(args)} />
      </div>
    </div>
  )
})

/** Links a component to the tokens inside it, and a token to what it is used in. */
function Family({ story, onSelect }: WorkbenchProps) {
  const rows = [
    { title: 'Built with', related: stories.filter(({ id }) => story.uses?.includes(id)) },
    { title: 'Used in', related: stories.filter(({ uses }) => uses?.includes(story.id)) },
  ]
  return rows.map(
    ({ title, related }) =>
      related.length > 0 && (
        <p key={title} className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="mr-1.5">{title}</span>
          {related.map(({ id, name }) => (
            <Chip key={id} size="small" onClick={() => onSelect(id)}>
              {name}
            </Chip>
          ))}
        </p>
      ),
  )
}

type FieldProps = { control: Control; value: Value; onChange: (value: Value) => void }

/** The controls are tokens too. */
function Field({ control, value, onChange }: FieldProps) {
  switch (control.type) {
    case 'toggle':
      return (
        <Switch
          size="small"
          label={control.label}
          description={control.hint}
          checked={Boolean(value)}
          onChange={onChange}
        />
      )
    case 'choice':
      return (
        <Select
          inline
          size="small"
          label={control.label}
          options={control.options}
          value={String(value)}
          onChange={onChange}
        />
      )
    case 'range':
      return (
        <Slider
          label={control.label}
          min={control.min}
          max={control.max}
          step={control.step}
          unit={control.unit}
          value={Number(value)}
          onChange={onChange}
        />
      )
    case 'text':
      return (
        <TextField
          label={control.label}
          value={String(value)}
          maxLength={control.maxLength}
          onChange={onChange}
        />
      )
  }
}

function Code({ source }: { source: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(source)
    } catch {
      showToast({ key: 'copy', tone: 'error', message: "Couldn't copy it. Select the code and copy it from there." })
      return
    }
    showToast({ key: 'copy', tone: 'success', message: 'The code is copied.', duration: 3 })
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  return (
    <div className="flex min-w-0 flex-col">
      <div className="flex h-10 items-center justify-between gap-4">
        <h4 className="text-xl font-semibold tracking-tight">Code</h4>
        <Button variant="secondary" size="small" status={copied ? 'done' : 'idle'} onClick={copy}>
          Copy
        </Button>
      </div>
      <pre className="mt-4 overflow-x-auto rounded-2xl bg-sunken p-5 font-mono text-base leading-relaxed xl:sticky xl:top-5">
        <code>
          {/* A changed line gets a new key, so it arrives with a short glow. The first ones don't. */}
          <AnimatePresence initial={false}>
            {source.split('\n').map((line) => (
              <span key={line} className="relative isolate block">
                <motion.span
                  aria-hidden
                  initial={{ opacity: 0.28 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: 0.9, ease: 'easeOut' }}
                  className="absolute inset-y-0 -inset-x-2 -z-10 rounded-md bg-accent"
                />
                {/* Splitting on quotes leaves the strings at the odd places */}
                {line.split(/("[^"]*"|'[^']*')/).map((part, i) => (
                  <span key={i} className={i % 2 ? 'text-accent' : ''}>
                    {part}
                  </span>
                ))}
              </span>
            ))}
          </AnimatePresence>
        </code>
      </pre>
    </div>
  )
}
