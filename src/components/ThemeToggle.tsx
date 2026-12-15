import { useEffect, useRef, useState } from 'react'
import { IconButton } from '../storybook/tokens/IconButton/IconButton'
import { hasPickedTheme, toggleTheme, useTheme } from '../theme'
import { dismissToast, showToast } from '../toast'

/** Seconds on the site, without touching the button, before it is pointed out. */
const PATIENCE = 30
const HINTED = 'theme-hint'

/** Hops now and then until it has been used, and is mentioned in a toast once. Never again after that. */
export function ThemeToggle() {
  const dark = useTheme() === 'dark'
  const [clicked, setClicked] = useState(false)
  // The theme can be changed from the front page too
  const used = clicked || hasPickedTheme()
  const hint = useRef(0)
  // Right after a click, the new icon gets to land before it reacts to the pointer
  const [landing, setLanding] = useState(false)
  const spot = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (used || wasHinted()) return
    let seconds = 0
    const timer = setInterval(() => {
      // Time in a hidden tab doesn't count, or the toast would come and go unseen
      if (document.hidden || ++seconds < PATIENCE) return
      clearInterval(timer)
      rememberHint()
      const dark = document.documentElement.dataset.theme === 'dark'
      hint.current = showToast({
        key: 'theme-hint',
        tone: 'neutral',
        message: dark ? 'This site has a light side too.' : 'This site has a dark side too.',
        action: 'Show me',
        duration: 8,
        onAction: () => toggle.current(),
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [used])

  // During the change the page is a picture, so the pointer seems to leave without moving
  useEffect(() => {
    if (!landing) return
    const onMove = (e: PointerEvent) => {
      const changing = document.documentElement.classList.contains('theme-change')
      if (!changing && !spot.current?.contains(e.target as Node)) setLanding(false)
    }
    addEventListener('pointermove', onMove)
    return () => removeEventListener('pointermove', onMove)
  }, [landing])

  const toggle = useRef(() => {})
  toggle.current = () => {
    setClicked(true)
    dismissToast(hint.current)
    setLanding(true)
    toggleTheme(spot.current ?? undefined)
  }

  return (
    <>
      <span
        ref={spot}
        className={`theme-button grid rounded-full ${used ? '' : 'hop'}`}
      >
        <IconButton
          variant="glass"
          label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
          round
          className={`active:scale-95! ${landing ? 'bg-text/4! inset-ring-text/12!' : ''}`}
          onClick={() => toggle.current()}
        >
          <Sky sun={dark} lively={!landing} />
        </IconButton>
      </span>
    </>
  )
}

function wasHinted() {
  try {
    return localStorage.getItem(HINTED) !== null
  } catch {
    // Without storage there is no way to know, so leave the visitor alone
    return true
  }
}
function rememberHint() {
  try {
    localStorage.setItem(HINTED, 'shown')
  } catch {
    // Storage is full or blocked. The toast still only comes once per visit.
  }
}

/**
 * One turns away while the other turns in, so the button is never empty.
 * Hovering turns the rays, or brings out the stars.
 */
function Sky({ sun, lively }: { sun: boolean; lively: boolean }) {
  const body = (up: boolean, away: string) =>
    `origin-center transition-[scale,rotate,opacity] duration-450 ease-[cubic-bezier(0.3,0.9,0.3,1)] ${up ? '' : `scale-0 opacity-0 ${away}`}`
  const star = 'origin-center scale-0 transition-[scale] ease-bounce [transform-box:fill-box]'
  const onHover = (motion: string) => (lively ? motion : '')
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-5.5 overflow-visible"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g className={body(sun, '-rotate-90')}>
        <circle
          cx="12"
          cy="12"
          r="4"
          className={`origin-center transition-[scale] duration-300 ease-bounce ${onHover('group-hover/act:scale-115')}`}
        />
        <path
          d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1.100 1.100M17.300 17.300l1.100 1.100M18.400 5.600l-1.100 1.100M6.700 17.300l-1.100 1.100"
          className={`origin-center transition-[rotate] duration-500 ease-bounce ${onHover('group-hover/act:rotate-45')}`}
        />
      </g>
      <g className={body(!sun, 'rotate-90')}>
        <path
          d="M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z"
          className={`origin-center transition-[rotate] duration-400 ease-bounce ${onHover('group-hover/act:-rotate-12')}`}
        />
        <g fill="currentColor" stroke="none">
          <circle cx="15.5" cy="8.500" r="1.500" className={`${star} duration-300 ${onHover('group-hover/act:scale-100')}`} />
          <circle
            cx="20"
            cy="4.500"
            r="1.200"
            className={`${star} duration-300 ${onHover('group-hover/act:scale-100 group-hover/act:delay-100')}`}
          />
        </g>
      </g>
    </svg>
  )
}
