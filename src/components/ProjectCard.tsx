import { useLocation, useViewTransitionState } from 'react-router'
import type { Project } from '../content'
import { isClosing, isProject, useHandOver } from '../transitions'
import { LinkCard } from '../storybook/components/LinkCard/LinkCard'

type Props = { project: Project; wide?: boolean; eager?: boolean }

/** A link card for a project. Its screenshot grows into the project page. */
export function ProjectCard({ project, wide, eager }: Props) {
  const to = `/projects/${project.slug}`
  // Only on the way out: once a project is open, this card may still be under it, and two
  // pictures can't share a name
  const leaving = useViewTransitionState(to)
  const { pathname } = useLocation()
  const opening = leaving && !isProject(pathname) && !isClosing()
  useHandOver(opening)
  return (
    <LinkCard
      to={to}
      image={project.shots[0].src}
      title={project.title}
      label={project.role}
      text={project.line}
      wide={wide}
      eager={eager}
      points={project.points.map(({ title }) => title)}
      transitionName={opening ? 'shot' : undefined}
    />
  )
}
