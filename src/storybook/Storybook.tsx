import { animate, AnimatePresence, motion, useMotionValue } from 'motion/react'
import {
  memo,
  startTransition,
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react'
import { useSearchParams } from 'react-router'
import { useTheme } from '../theme'
import { ChipGroup } from './components/ChipGroup/ChipGroup'
import { Marker } from './Marker'
import { stories, storyGroups } from './stories'
import { Button } from './tokens/Button/Button'
import { Card } from './tokens/Card/Card'
import { Chip } from './tokens/Chip/Chip'
import { Heading } from './tokens/Heading/Heading'
import { IconButton } from './tokens/IconButton/IconButton'
import { Select } from './tokens/Select/Select'
import { Slider } from './tokens/Slider/Slider'
import { Switch } from './tokens/Switch/Switch'
import { TextField } from './tokens/TextField/TextField'
import { showToast } from '../toast'
import type { Args, Control, SetArg, Story, Value } from './types'

/** What the visitor has done to one story: its arguments, the state they came from, and a count that remounts it. */
type Work = { id: string; args: Args; picked: string; run: number }

const start = (story: Story): Work => {
  const first = Object.keys(story.states)[0]
  return { id: story.id, args: story.states[first], picked: first, run: 0 }
}

/**
 * Whether the controls were changed since the state was picked. The state stays the one picked
 * however it is changed, even into the look of another one: fiddling never takes you anywhere.
 */
const changed = (story: Story, work: Work) =>
  !Object.entries(story.states[work.picked]).every(([key, value]) => work.args[key] === value)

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

  // Kept up here, so the menu can show the states and pick them
  const [kept, setWork] = useState(() => start(story))
  // A new story starts fresh. What was kept belongs to the last one, so it is not read even for this render.
  const work = kept.id === story.id ? kept : start(story)
  if (kept !== work) setWork(work)
  const edited = changed(story, work)
  const pickState = (name: string) =>
    setWork((w) => ({ ...w, args: story.states[name], picked: name, run: w.run + 1 }))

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
  // It fits in the window, so the dock at its bottom is always in sight.
  // Clipped rather than hidden: hidden would make it a scroller, and the drawer would stick to it instead of the screen.
  return (
    <Card
      data-token-skip
      className="relative overflow-clip lg:grid lg:h-[clamp(34rem,calc(100svh-6rem),62rem)] lg:grid-cols-[15rem_1fr] lg:grid-rows-[minmax(0,1fr)]"
    >
      <div className="relative max-lg:contents">
        <motion.nav
          ref={nav}
          layoutScroll
          aria-label="Components"
          className="relative isolate flex gap-1 overflow-x-auto border-line bg-sunken p-3 select-none [scrollbar-width:thin] max-lg:border-b lg:absolute lg:inset-0 lg:flex-col lg:overflow-x-hidden lg:overflow-y-auto lg:overscroll-contain lg:border-r lg:p-4"
        >
          {storyGroups.map(({ title, stories }) => (
            <div key={title} className="flex gap-1 lg:mb-6 lg:flex-col">
              <p className="px-4 pt-1 pb-1.5 text-soft max-lg:sr-only">{title}</p>
              {stories.map(({ id, name, states }) => (
                <div key={id} className="contents">
                  <button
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
                  {/* The open story lists its states under it. Small screens have chips for them instead. */}
                  {id === chosen && id === story.id && (
                    <div role="group" aria-label={`${name}, states`} className="mt-1 mb-2 ml-6 hidden flex-col border-l border-line lg:flex">
                      {Object.keys(states).map((state) => (
                        <button
                          key={state}
                          type="button"
                          aria-pressed={state === work.picked}
                          onClick={() => pickState(state)}
                          className={`relative rounded-r-lg py-1.5 pr-3 pl-4 text-left transition-[color,opacity] duration-200 starting:opacity-0 ${state === work.picked ? 'font-medium text-text before:absolute before:inset-y-1.5 before:-left-px before:w-0.5 before:rounded-full before:bg-accent' : 'text-soft hover:text-text'}`}
                        >
                          {state}
                          {/* Changed since it was picked. A click on it again starts it over. */}
                          {state === work.picked && edited && (
                            <span title="Changed. Pick it again to start over." className="ml-2 inline-block size-1.5 rounded-full bg-accent align-middle transition-[scale] duration-200 starting:scale-0">
                              <span className="sr-only">, changed</span>
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))}
        </motion.nav>
      </div>
      <Workbench key={story.id} story={story} work={work} setWork={setWork} onSelect={pick} />
    </Card>
  )
}

type WorkbenchProps = {
  story: Story
  work: Work
  setWork: Dispatch<SetStateAction<Work>>
  onSelect: (id: string) => void
}

type Sheet = 'controls' | 'code' | null

const Workbench = memo(function Workbench({ story, work, setWork, onSelect }: WorkbenchProps) {
  const { args, picked, run } = work
  const names = Object.keys(story.states)
  const [ownDark, setOwnDark] = useState<boolean | null>(null)
  const [phone, setPhone] = useState(false)

  const siteTheme = useTheme()
  // The preview follows the site until the visitor picks a theme for it.
  const dark = ownDark ?? siteTheme === 'dark'

  const set: SetArg = (name, value) => setWork((w) => ({ ...w, args: { ...w.args, [name]: value } }))
  const reset = (name: string) =>
    setWork((w) => ({ ...w, args: story.states[name], picked: name, run: w.run + 1 }))
  const edited = changed(story, work)

  // While the controls below are out of sight, a dock at the bottom brings them up over the preview
  const [sheet, setSheet] = useState<Sheet>(null)
  const [below, setBelow] = useState(true)
  const box = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // On large screens the story scrolls in its own box, on small ones with the page
    const wide = matchMedia('(min-width: 64rem)')
    let watcher: IntersectionObserver | undefined
    const watch = () => {
      watcher?.disconnect()
      watcher = new IntersectionObserver(
        ([entry]) => setBelow(entry.isIntersecting),
        // Gone as soon as the controls begin to come up, while they are still under the bar
        { root: wide.matches ? box.current : null },
      )
      if (panel.current) watcher.observe(panel.current)
    }
    watch()
    wide.addEventListener('change', watch)
    return () => {
      watcher?.disconnect()
      wide.removeEventListener('change', watch)
    }
  }, [])
  // Open, it stays while the story changes size under it. Scrolling the controls into view puts it away.
  useEffect(() => {
    if (!below || !sheet) return
    const scroller = matchMedia('(min-width: 64rem)').matches ? box.current : window
    const away = () => setSheet(null)
    scroller?.addEventListener('scroll', away, { passive: true, once: true })
    return () => scroller?.removeEventListener('scroll', away)
  }, [below, sheet])

  const controls = (columns: boolean) => (
    <Controls
      story={story}
      args={args}
      set={set}
      dirty={edited}
      onReset={() => reset(picked)}
      dark={dark}
      onDark={setOwnDark}
      phone={phone}
      onPhone={setPhone}
      columns={columns}
    />
  )

  return (
    <div ref={box} className="flex min-w-0 flex-col *:shrink-0 lg:overflow-y-auto lg:[scrollbar-width:thin]">
      <div className="gap-x-10 p-5 md:px-8 md:pt-7 xl:grid xl:grid-cols-[minmax(0,34rem)_auto] xl:justify-between">
        <Heading size="small" intro={story.about}>
          {story.name}
        </Heading>
        <Family story={story} onSelect={onSelect} />
      </div>

      {/* Large screens list the states in the menu */}
      <ChipGroup
        label="States"
        options={names}
        value={picked}
        onChange={reset}
        oneLine
        className="px-5 pt-1 pb-6 select-none md:px-8 lg:hidden"
      />

      <div className="bg-sunken p-3 md:p-5">
        <div
          data-theme={dark ? 'dark' : 'light'}
          className={`mx-auto grid min-h-[26rem] grid-cols-1 place-items-center overflow-x-clip rounded-2xl bg-surface px-4 py-10 text-text transition-[max-width,background-color] duration-500 sm:px-5 ${phone ? 'max-w-[23.5rem]' : 'max-w-[70rem]'}`}
        >
          {/* Remount when a state is picked, so a component's own state starts fresh too */}
          <div key={run} className="grid w-full grid-cols-1 place-items-center">
            {story.render(args, set)}
          </div>
        </div>
      </div>

      <Dock
        sheet={sheet}
        onSheet={setSheet}
        shown={!below || sheet !== null}
        controls={controls(true)}
        code={<Code source={story.code(args)} bare />}
      />

      <div ref={panel} className="grid gap-10 p-5 md:p-8 xl:grid-cols-2 xl:gap-12">
        {controls(false)}
        <Code source={story.code(args)} />
      </div>
    </div>
  )
})

type ControlsProps = {
  story: Story
  args: Args
  set: SetArg
  dirty: boolean
  onReset: () => void
  dark: boolean
  onDark: (dark: boolean) => void
  phone: boolean
  onPhone: (phone: boolean) => void
  /** For the drawer: two columns, where height is short, and no heading, as its tab names it. */
  columns: boolean
}

function Controls({ story, args, set, dirty, onReset, dark, onDark, phone, onPhone, columns }: ControlsProps) {
  return (
    // Like an app's settings, its words aren't for selecting. What is typed in a field still is.
    <div className="min-w-0 select-none [&_:is(input,textarea)]:select-text">
      <div className="flex h-10 items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {/* In the drawer, its tab says it */}
          {!columns && <h4 className="text-xl font-semibold tracking-tight">Controls</h4>}
          {dirty && (
            <Button variant="quiet" size="small" onClick={onReset}>
              Reset
            </Button>
          )}
        </div>
        {/* How the preview is shown, rather than what is in it */}
        <div className="flex gap-5">
          <div>
            <Switch size="small" label="Dark" checked={dark} onChange={onDark} />
          </div>
          {/* On a phone it is a phone already */}
          <div className="max-sm:hidden">
            <Switch size="small" label="Phone" checked={phone} onChange={onPhone} />
          </div>
        </div>
      </div>
      <div className={`mt-4 grid gap-y-5 ${columns ? 'gap-x-10 sm:grid-cols-2' : ''}`}>
        {story.controls.map((control) => (
          <Field
            key={control.name}
            control={control}
            value={args[control.name]}
            disabled={control.when ? !control.when(args) : false}
            onChange={(value) => set(control.name, value)}
          />
        ))}
      </div>
    </div>
  )
}

type DockProps = {
  sheet: Sheet
  onSheet: (sheet: Sheet) => void
  shown: boolean
  controls: ReactNode
  code: ReactNode
}

const EASE = [0.2, 0.9, 0.3, 1] as const
const tabs = [
  { name: 'controls', label: 'Controls' },
  { name: 'code', label: 'Code' },
] as const
/** How far the pointer moves before a press on the bar counts as dragging it. */
const SLOP = 4

/** The drawer's height: one for both tabs, so switching never jumps. Dragging changes it. */
const startHeight = () => Math.round(Math.min(innerHeight * 0.42, 352))
const tallest = () => Math.round(Math.min(innerHeight * 0.7, 520))

/**
 * A drawer on the bottom edge, while the controls below are out of sight. Closed, it is a slim bar.
 * A click anywhere on it opens or closes it, and it can be dragged to open, close or any height.
 */
function Dock({ sheet, onSheet, shown, controls, code }: DockProps) {
  const open = sheet !== null
  // What shows while it closes, when nothing is picked any more
  const last = useRef<Exclude<Sheet, null>>('controls')
  if (sheet) last.current = sheet
  const tab = sheet ?? last.current

  const [height, setHeight] = useState(startHeight)
  const live = useMotionValue(0)
  const drag = useRef<{ y: number; from: number; moved: boolean } | null>(null)
  const dragged = useRef(false)

  // Follows open and closed, except while a finger or the pointer has hold of it
  useEffect(() => {
    if (drag.current?.moved) return
    const motion = animate(live, open ? height : 0, { duration: 0.4, ease: EASE })
    return () => motion.stop()
  }, [open, height, live])

  // Open, a press anywhere outside it puts it away, the story above it included
  const drawer = useRef<HTMLDivElement>(null)

  // While the bar is on screen it has the bottom edge, so the button back to the top steps aside
  const [onScreen, setOnScreen] = useState(false)
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting))
    if (drawer.current) watcher.observe(drawer.current)
    return () => watcher.disconnect()
  }, [])
  // A bar slid away still touches the edge it hides behind, so it has to be meant to show as well
  useEffect(() => {
    const html = document.documentElement
    if (onScreen && shown) html.dataset.dock = ''
    else delete html.dataset.dock
    return () => {
      delete html.dataset.dock
    }
  }, [onScreen, shown])
  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => {
      if (!drawer.current?.contains(e.target as Node)) onSheet(null)
    }
    document.addEventListener('pointerdown', away, true)
    return () => document.removeEventListener('pointerdown', away, true)
  }, [open, onSheet])

  const press = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    drag.current = { y: e.clientY, from: live.get(), moved: false }
  }
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const now = drag.current
    if (!now) return
    const dy = e.clientY - now.y
    if (!now.moved) {
      if (Math.abs(dy) < SLOP) return
      now.moved = true
      // Held from here on, even past the edge of the bar. Not before, so a tab still gets its click.
      e.currentTarget.setPointerCapture(e.pointerId)
      if (!open) onSheet(last.current)
    }
    live.set(Math.max(0, Math.min(tallest(), now.from - dy)))
  }
  const release = () => {
    const now = drag.current
    drag.current = null
    if (!now?.moved) return
    dragged.current = true
    const at = live.get()
    // Let go low, and it shuts. Anywhere else, it stays that tall.
    if (at < 96) {
      onSheet(null)
      if (!open) animate(live, 0, { duration: 0.3, ease: EASE })
    } else setHeight(Math.round(at))
  }
  const click = (e: React.MouseEvent) => {
    // The end of a drag is no click, and the tabs and the arrow do their own thing
    if (dragged.current) {
      dragged.current = false
      return
    }
    if ((e.target as Element).closest('button')) return
    onSheet(open ? null : last.current)
  }

  return (
    // Sticks to the bottom of the view and takes no room. The clip keeps the hidden bar from adding to the scroll.
    <div className="pointer-events-none sticky bottom-0 z-30 h-0">
      <div className="absolute inset-x-0 bottom-0 flex h-[36rem] flex-col justify-end overflow-hidden">
        <motion.div
          ref={drawer}
          initial={false}
          animate={{ y: shown ? 0 : '100%' }}
          transition={{ duration: 0.22, ease: [0.4, 0, 1, 1] }}
          inert={!shown}
          onKeyDown={(e) => e.key === 'Escape' && onSheet(null)}
          className="pointer-events-auto relative isolate"
        >
          {/* The same glass as the header, so the story shows through it, blurred, as it comes up */}
          <span aria-hidden className="glass absolute inset-0 -z-10" />
          <div
            onPointerDown={press}
            onPointerMove={move}
            onPointerUp={release}
            onPointerCancel={release}
            onClick={click}
            className="group/bar relative flex h-14 cursor-pointer touch-none items-center gap-3 px-3 select-none md:px-5"
          >
            {/* Says it can be pulled */}
            <span
              aria-hidden
              className="absolute top-1.5 left-1/2 h-1 w-9 -translate-x-1/2 rounded-full bg-line transition-[background-color,width] duration-200 group-hover/bar:w-11 group-hover/bar:bg-soft"
            />
            <div role="tablist" aria-label="Controls and code" className="relative isolate flex gap-1">
              {tabs.map(({ name, label }) => (
                <button
                  key={name}
                  type="button"
                  role="tab"
                  aria-selected={sheet === name}
                  aria-controls="dock-panel"
                  onClick={() => onSheet(sheet === name ? null : name)}
                  className={`relative rounded-lg px-3.5 py-1.5 font-medium duration-150 ease-out ${sheet === name ? 'text-canvas transition-[color] delay-75' : 'text-soft transition hover:bg-sunken hover:text-text active:scale-95'}`}
                >
                  {sheet === name && <Marker id="dock-tab" radius={8} />}
                  {label}
                </button>
              ))}
            </div>
            <IconButton
              icon={open ? 'down' : 'up'}
              label={open ? 'Hide' : 'Show the controls'}
              size="small"
              round
              onClick={() => onSheet(open ? null : last.current)}
              className="ml-auto"
            />
          </div>
          <motion.div id="dock-panel" role="tabpanel" inert={!open} style={{ height: live }} className="overflow-hidden">
            <div className="h-full overflow-y-auto overscroll-contain border-t border-line px-5 pt-4 pb-6 [scrollbar-width:thin] md:px-8">
              {tab === 'controls' ? controls : code}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}

/** Links a component to the tokens inside it, and a token to what it is used in. */
function Family({ story, onSelect }: { story: Story; onSelect: (id: string) => void }) {
  const rows = [
    { title: 'Built with', related: stories.filter(({ id }) => story.uses?.includes(id)) },
    { title: 'Used in', related: stories.filter(({ uses }) => uses?.includes(story.id)) },
  ]
  if (rows.every(({ related }) => related.length === 0)) return null
  // Beside the heading on wide screens, lined up on the right
  return (
    <div className="mt-4 grid content-start gap-2.5 select-none xl:mt-1.5 xl:justify-items-end">
      {rows.map(
        ({ title, related }) =>
          related.length > 0 && (
            <p key={title} className="flex flex-wrap items-center gap-1.5 xl:justify-end">
              <span className="mr-1.5 text-soft">{title}</span>
              {related.map(({ id, name }) => (
                <Chip key={id} size="small" onClick={() => onSelect(id)}>
                  {name}
                </Chip>
              ))}
            </p>
          ),
      )}
    </div>
  )
}

type FieldProps = { control: Control; value: Value; disabled: boolean; onChange: (value: Value) => void }

/** The controls are tokens too. */
function Field({ control, value, disabled, onChange }: FieldProps) {
  switch (control.type) {
    case 'toggle':
      return (
        <Switch
          size="small"
          label={control.label}
          description={control.hint}
          checked={Boolean(value)}
          disabled={disabled}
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
          disabled={disabled}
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
          disabled={disabled}
          onChange={onChange}
        />
      )
    case 'text':
      return (
        <TextField
          label={control.label}
          value={String(value)}
          maxLength={control.maxLength}
          disabled={disabled}
          onChange={onChange}
        />
      )
  }
}

/** Bare leaves the heading out, where a tab already names it. */
function Code({ source, bare }: { source: string; bare?: boolean }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(source)
    } catch {
      showToast({ key: 'copy', tone: 'error', message: "Couldn't copy it. Select the code and copy it from there." })
      return
    }
    showToast({ key: 'copy', tone: 'success', message: 'Code copied.', duration: 3 })
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  return (
    <div className="relative flex min-w-0 flex-col gap-4">
      {/* Bare, the button sits in the corner of the code */}
      <div className={`select-none ${bare ? 'absolute top-3 right-3 z-10' : 'flex h-10 items-center justify-between gap-4'}`}>
        {!bare && <h4 className="text-xl font-semibold tracking-tight">Code</h4>}
        <Button variant="secondary" size="small" status={copied ? 'done' : 'idle'} onClick={copy}>
          Copy
        </Button>
      </div>
      <pre className="overflow-x-auto rounded-2xl bg-sunken p-5 font-mono text-base leading-relaxed">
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
