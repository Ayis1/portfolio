import { motion, useScroll } from 'motion/react'
import { useScrolledPast } from '../scroll'
import { IconButton } from '../storybook/tokens/IconButton/IconButton'

/**
 * Comes in once there is something to scroll back over. The ring shows how far down the page is.
 * It steps aside while the storybook's drawer has the bottom edge.
 */
export function ScrollToTop() {
  const shown = useScrolledPast(600)
  const { scrollYProgress } = useScroll()
  return (
    <div
      className={`fixed right-4 bottom-4 z-30 transition-[opacity,translate,visibility] duration-400 ease-out md:right-7 md:bottom-7 [html[data-dock]_&]:invisible [html[data-dock]_&]:translate-y-6 [html[data-dock]_&]:opacity-0 ${shown ? '' : 'invisible translate-y-6 opacity-0'}`}
    >
      <IconButton
        icon="up"
        label="Back to the top"
        variant="floating"
        size="large"
        round
        onClick={() => {
          const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
          scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' })
        }}
      />
      <svg
        aria-hidden
        viewBox="0 0 52 52"
        className="pointer-events-none absolute inset-0 -rotate-90 fill-none stroke-accent"
      >
        <motion.circle
          cx="26"
          cy="26"
          r="24.5"
          strokeWidth="3"
          strokeLinecap="round"
          style={{ pathLength: scrollYProgress }}
        />
      </svg>
    </div>
  )
}
