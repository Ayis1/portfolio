import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router'
import type { Project } from '../content'
import { ProjectView } from '../pages/ProjectPage'
import { IconButton } from '../storybook/tokens/IconButton/IconButton'
import { closeSheet, markClosing } from '../transitions'

type Props = {
  project: Project
  /** The page under it, and where closing it leads. */
  behind: string
}

/**
 * A project as a large sheet over the page it was opened from. It slides up from the bottom, and
 * the page waits under it, right where it was left.
 */
export function ProjectSheet({ project, behind }: Props) {
  const navigate = useNavigate()
  const { key } = useLocation()
  const panel = useRef<HTMLDivElement>(null)
  const close = useRef(() => {})
  // Opened from a page here, it goes back to it. Opened from a link elsewhere, it goes to Projects.
  close.current = () =>
    closeSheet(() => (key === 'default' ? navigate(behind, { replace: true }) : navigate(-1)))

  // The page under it stays where it is
  useEffect(() => {
    const html = document.documentElement
    html.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close.current()
    addEventListener('keydown', onKey)
    // The browser's back button closes it the same way
    addEventListener('popstate', markClosing)
    return () => {
      html.style.overflow = ''
      removeEventListener('keydown', onKey)
      removeEventListener('popstate', markClosing)
    }
  }, [])

  // A new project starts at its top, with the keyboard inside it
  useEffect(() => {
    panel.current?.scrollTo({ top: 0 })
    panel.current?.focus({ preventScroll: true })
  }, [project.slug])

  return (
    <div className="fixed inset-0 z-38">
      {/* Part of the page's own picture, so the blur fades in and out with it */}
      <div aria-hidden onClick={() => close.current()} className="absolute inset-0 bg-black/30 backdrop-blur-[6px]" />
      <div
        data-sheet
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={project.title}
        tabIndex={-1}
        className="absolute inset-x-0 top-[5.25rem] bottom-0 mx-auto w-[min(100%-1rem,78rem)] overflow-y-auto overscroll-contain rounded-t-[2rem] border border-b-0 border-line bg-canvas shadow-pop outline-none sm:w-[min(100%-3rem,78rem)]"
      >
        {/* Takes no room, and stays in the corner while the project scrolls */}
        <div className="sticky top-0 z-10 flex h-0 justify-end">
          <div className="pt-4 pr-4 md:pt-6 md:pr-6">
            <IconButton icon="close" label="Close" variant="outlined" size="large" round onClick={() => close.current()} />
          </div>
        </div>
        <ProjectView project={project} over />
      </div>
    </div>
  )
}
