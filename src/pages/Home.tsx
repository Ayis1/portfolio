import { useState } from 'react'
import { LayerStack } from '../components/LayerStack'
import { Samples } from '../components/Samples'
import { projects } from '../content'
import { PreviewList } from '../storybook/components/PreviewList/PreviewList'
import { Button, ButtonLink } from '../storybook/tokens/Button/Button'
import { PageTitle } from './Pages'
import { Heading } from '../storybook/tokens/Heading/Heading'

export function Home() {
  return (
    <>
      <PageTitle>Johannes' portfolio</PageTitle>
      {/* The dotted ground under the stack reaches past the edge of a small window */}
      <div className="overflow-x-clip">
        <Hero />
      </div>
      <section className="page py-20 md:py-32">
        <Heading>Three things I've built</Heading>
        <div className="mt-10 md:mt-14">
          <PreviewList
            autoPlay
            items={projects.map((p) => ({
              title: p.title,
              label: p.role,
              text: p.line,
              image: p.shots[0].src,
              to: `/projects/${p.slug}`,
            }))}
          />
        </div>
      </section>
      <Samples />
    </>
  )
}

function Hero() {
  const [apart, setApart] = useState(true)
  return (
    <section className="page grid items-center lg:h-[min(calc(100svh-4.5rem),54rem)] lg:min-h-[38rem] lg:grid-cols-[1fr_1.05fr] lg:gap-6">
      <div className="relative z-10 pt-10 lg:pt-0 lg:pb-10">
        <Heading
          size="display"
          intro="I'm Johannes, a full-stack developer in Aarhus. I specialise in React and TypeScript, and I'm just as at home in the backend and the database."
        >
          Good design deserves a developer to match
        </Heading>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <ButtonLink to="/projects">See my work</ButtonLink>
          <Button variant="quiet" onClick={() => setApart(!apart)}>
            {apart ? 'Put it together' : 'Pull it apart'}
          </Button>
        </div>
      </div>
      {/* Left out of "Show the tokens": it moves too much for outlines to sit still on it */}
      <div data-token-skip className="relative h-[28rem] max-lg:-mx-5 max-lg:overflow-hidden sm:h-[40rem] lg:h-full">
        <LayerStack apart={apart} />
        <p className="pointer-events-none absolute inset-x-0 bottom-1 text-center text-soft max-sm:text-sm lg:bottom-5">
          {/* A plain patch keeps the dots behind from running through the words */}
          <span className="rounded-full bg-canvas px-3 py-1">
            {apart
              ? 'Follow a change down to the database'
              : 'The same app, with every layer in place'}
          </span>
        </p>
      </div>
    </section>
  )
}
