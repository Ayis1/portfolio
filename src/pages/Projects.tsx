import { lazy, Suspense } from 'react'
import { ProjectCard } from '../components/ProjectCard'
import { Skills } from '../components/Skills'
import { ShowTokens } from '../components/TokenView'
import { projects } from '../content'
import { PageTitle } from './Pages'
import { Heading } from '../storybook/tokens/Heading/Heading'

/** The biggest part of the site, so it loads on its own instead of with the front page. */
const Storybook = lazy(() => import('../storybook/Storybook').then((m) => ({ default: m.Storybook })))

export function Projects() {
  const [platform, ...others] = projects
  return (
    <>
      <PageTitle>Projects & skills</PageTitle>
      <div className="page pt-12 md:pt-20">
        <Heading
          size="display"
          intro="The work I'm most proud of, the skills I use to do it, and the storybook this site is built from."
        >
          Projects & skills
        </Heading>
        <div className="mt-12 grid gap-5 md:mt-16 lg:grid-cols-2">
          <div className="grid lg:col-span-2">
            <ProjectCard project={platform} wide />
          </div>
          {others.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      </div>

      <Skills />

      <section id="storybook" className="page py-20 md:py-32">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <Heading intro="Every page on this site is put together from the parts in here, so a change in one place reaches them all. Tokens are the small parts, like a button or a chip. Components are the bigger pieces, usually built from tokens.">
            The storybook behind this site
          </Heading>
          <ShowTokens variant="secondary" />
        </div>
        <div className="mt-10 max-md:-mx-2 md:mt-14">
          {/* Holds roughly the storybook's room while it loads, so the page below doesn't jump */}
          <Suspense fallback={<div className="h-[44rem] rounded-3xl bg-sunken" />}>
            <Storybook />
          </Suspense>
        </div>
      </section>
    </>
  )
}
