import { ProjectCard } from '../components/ProjectCard'
import { Skills } from '../components/Skills'
import { ShowTokens } from '../components/TokenView'
import { projects, repo } from '../content'
import { IconButton } from '../storybook/tokens/IconButton/IconButton'
import { Storybook } from '../storybook/Storybook'
import { PageTitle } from './Pages'
import { Heading } from '../storybook/tokens/Heading/Heading'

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
          <Heading intro="Every page on this site is put together from the parts in here, so a change in one place reaches them all. Tokens are the small parts, like a button or a chip. Components are built from tokens, or do something too big for one.">
            The storybook behind this site
          </Heading>
          <div className="flex flex-wrap gap-3">
            <ShowTokens variant="secondary" />
            <IconButton href={repo} icon="github" label="See the code on GitHub" variant="outlined" size="large" />
          </div>
        </div>
        <div className="mt-10 max-md:-mx-2 md:mt-14">
          <Storybook />
        </div>
      </section>
    </>
  )
}
