import { Link, useParams } from 'react-router'
import type { Project } from '../content'
import { ScreenStack } from '../components/ScreenStack'
import { projects } from '../content'
import { ButtonLink } from '../storybook/tokens/Button/Button'
import { Card } from '../storybook/tokens/Card/Card'
import { Heading } from '../storybook/tokens/Heading/Heading'
import { Point } from '../storybook/tokens/Point/Point'
import { NotFound } from './NotFound'
import { titled } from './Pages'

export function ProjectPage() {
  const { slug } = useParams()
  const index = projects.findIndex((p) => p.slug === slug)
  if (index < 0) return <NotFound />

  return <ProjectView project={projects[index]} />
}

type Props = {
  project: Project
  /** Opened over a page, where the next project replaces this one instead of adding a page. */
  over?: boolean
}

/** Everything about one project. On a page of its own, or over the page it was opened from. */
export function ProjectView({ project, over }: Props) {
  const index = projects.indexOf(project)
  const next = projects[(index + 1) % projects.length]
  return (
    <article key={project.slug}>
      <title>{titled(project.title)}</title>
      <div className="page pt-12 md:pt-20">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <Heading size="display" intro={project.intro}>
            {project.title}
          </Heading>
          {project.link && (
            <ButtonLink to={project.link.href}>{project.link.label}</ButtonLink>
          )}
        </div>
        <dl className="mt-10 grid grid-cols-2 gap-x-5 gap-y-6 border-t border-line pt-6 sm:gap-x-8 lg:grid-cols-4">
          {project.facts.map(([term, detail]) => (
            <div key={term}>
              <dt className="text-soft">{term}</dt>
              <dd className="mt-1 max-w-[26ch] text-lg leading-snug font-medium">{detail}</dd>
            </div>
          ))}
        </dl>
        {/* Grows out of the card's picture when a card hands one over. See useHandOver. */}
        <Card
          tone="sunken"
          data-shot
          className="mt-12 p-4 md:mt-16 md:p-10 lg:px-20 lg:py-14"
        >
          <ScreenStack shots={project.shots} />
        </Card>
      </div>

      <section className="page pt-20 md:pt-28">
        <Heading>{project.pointsTitle}</Heading>
        <div className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2 md:mt-12 xl:grid-cols-4">
          {project.points.map(({ title, body }) => (
            <Point key={title} title={title} mark="line">
              {body}
            </Point>
          ))}
        </div>
      </section>

      <div className="page space-y-12 py-20 md:space-y-16 md:py-28">
        {project.story.map(({ heading, body }) => (
          <section key={heading} className="grid gap-x-10 gap-y-3 lg:grid-cols-[1fr_1.6fr]">
            <Heading as="h2" size="small">
              {heading}
            </Heading>
            <p className="max-w-[62ch] text-lg leading-relaxed text-pretty md:text-xl md:leading-relaxed">
              {body}
            </p>
          </section>
        ))}
      </div>

      <Link
        to={`/projects/${next.slug}`}
        viewTransition
        replace={over}
        preventScrollReset={over}
        className="group block border-t border-line transition-colors hover:bg-surface"
      >
        <span className="page block py-12 md:py-16">
          <span className="block text-soft">Next project</span>
          <span className="mt-1 block text-title font-semibold transition-colors group-hover:text-accent">
            {next.title}
          </span>
        </span>
      </Link>
    </article>
  )
}
