import { createContext, useContext, useEffect, useLayoutEffect, useState, type ReactNode } from 'react'
import { useViewTransitionState } from 'react-router'
import { ProjectCard } from '../components/ProjectCard'
import { ProjectSheet } from '../components/ProjectSheet'
import { projects } from '../content'
import { Heading } from '../storybook/tokens/Heading/Heading'
import { order, PAGE_SLIDES, sheetClosed, useWhere } from '../transitions'
import { About } from './About'
import { Home } from './Home'
import { NotFound } from './NotFound'
import { ProjectPage } from './ProjectPage'
import { Projects } from './Projects'

const pages: Record<string, () => ReactNode> = {
  '/': () => <Home />,
  '/projects': () => <Projects />,
  '/about': () => <About />,
}

/** Seconds for a slide to the next page, and for one that passes a page on the way. */
const NEAR = 0.75
const FAR = 1.1

const Behind = createContext(false)

/** What the browser tab says: the page, then my name. With no page, the front page's title. */
export const titled = (page?: string) =>
  page ? `${page} · Johannes Pedersen` : 'Johannes Pedersen · Full-stack developer'

/** The title of a page, unless the page is only showing behind a project. */
export function PageTitle({ children }: { children?: string }) {
  return useContext(Behind) ? null : <title>{titled(children)}</title>
}

type Trip = { dir: number; far: number; id: number }
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * The pages sit side by side in the order of the menu, and slide past each other. Going two pages
 * along flies past the one in between. A project opens as a sheet over the page it came from,
 * which stays mounted underneath, so nothing on it starts over.
 */
export function Pages() {
  const { path, slug, behind } = useWhere()
  const project = slug ? projects.find((p) => p.slug === slug) : undefined
  // True for a change that came with a view transition, which is every link on this site
  const moving = useViewTransitionState(path)

  const [seen, setSeen] = useState({ behind, open: Boolean(project) })
  const [trip, setTrip] = useState<Trip | null>(null)
  const [opening, setOpening] = useState(0)
  // Worked out while rendering, so the page passed on the way is in the very same picture
  if (seen.behind !== behind || seen.open !== Boolean(project)) {
    const from = order.indexOf(seen.behind)
    const to = order.indexOf(behind)
    setSeen({ behind, open: Boolean(project) })
    if (PAGE_SLIDES && moving && from >= 0 && to >= 0 && from !== to && !calm())
      setTrip({ dir: Math.sign(to - from), far: Math.abs(to - from), id: Date.now() })
    if (project && !seen.open && moving && !calm()) setOpening(Date.now())
  }

  useLayoutEffect(() => {
    if (!trip) return
    const html = document.documentElement
    const time = trip.far > 1 ? FAR : NEAR
    html.dataset.slide = ''
    html.style.setProperty('--slide-dir', String(trip.dir))
    html.style.setProperty('--slide-far', String(trip.far))
    html.style.setProperty('--slide-time', `${time}s`)
    const timer = setTimeout(() => setTrip(null), time * 1000 + 200)
    return () => {
      clearTimeout(timer)
      delete html.dataset.slide
      ;['--slide-dir', '--slide-far', '--slide-time'].forEach((name) => html.style.removeProperty(name))
    }
  }, [trip])

  useLayoutEffect(() => {
    if (!opening) return
    const html = document.documentElement
    html.classList.add('sheet-opening')
    const timer = setTimeout(() => setOpening(0), 900)
    return () => {
      clearTimeout(timer)
      html.classList.remove('sheet-opening')
    }
  }, [opening])

  // Every project picture, loaded quietly once the page has settled: the ones on Projects are
  // ready before it flies past, and a project's sheet opens with its pictures in place.
  // Not for a visitor who has asked to save data. Their pictures load when a link is pointed at.
  useEffect(() => {
    if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return
    const timer = setTimeout(() => {
      projects.forEach(({ shots }) =>
        shots.forEach(({ src }) => {
          const picture = new Image()
          picture.fetchPriority = 'low'
          picture.src = src
          picture.decode().catch(() => {})
        }),
      )
      // The storybook too, so it is ready by the time Projects slides in
      import('../storybook/Storybook').catch(() => {})
    }, 1500)
    return () => clearTimeout(timer)
  }, [])

  // The sheet is gone, so a closing slide can go ahead
  useLayoutEffect(() => {
    if (!project) sheetClosed()
  }, [project])

  if (slug && !project) return <NotFound />
  const page = pages[behind]
  if (!page) return <ProjectPage />
  return (
    <>
      <Behind.Provider value={Boolean(project)}>
        <div inert={Boolean(project)} className="contents">
          {page()}
        </div>
      </Behind.Provider>
      {project && <ProjectSheet project={project} behind={behind} />}
      {trip && trip.far > 1 && <Passing key={trip.id} dir={trip.dir} />}
    </>
  )
}

/** The page in between, as it flies past: the top of the real one. Out of sight, except then. */
function Passing({ dir }: { dir: number }) {
  const [platform, ...others] = projects
  return (
    <div aria-hidden inert data-token-skip className="pointer-events-none fixed inset-0 overflow-hidden">
      <div data-passing style={{ translate: `${dir * 100}% 0` }} className="absolute inset-0 bg-canvas pt-[4.5rem]">
        <div className="page pt-12 md:pt-20">
          <Heading
            size="display"
            intro="The work I'm most proud of, the skills I use to do it, and the storybook this site is built from."
          >
            Projects & skills
          </Heading>
          <div className="mt-12 grid gap-5 md:mt-16 lg:grid-cols-2">
            <div className="grid lg:col-span-2">
              <ProjectCard project={platform} wide eager />
            </div>
            {others.map((project) => (
              <ProjectCard key={project.slug} project={project} eager />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
