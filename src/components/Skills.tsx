import { useEffect, useRef, useState } from 'react'
import { skills } from '../content'
import { LayerDiagram } from '../storybook/components/LayerDiagram/LayerDiagram'
import { Skill } from '../storybook/components/Skill/Skill'
import { Heading } from '../storybook/tokens/Heading/Heading'

/**
 * Each group of skills belongs to a layer. The last one, how I work, holds them all together.
 * The diagram follows the one in the middle of the screen. Only scrolling moves it: while
 * scrolling, the pointer rests somewhere in the middle and would pull it the other way.
 */
export function Skills() {
  const [active, setActive] = useState(0)
  const list = useRef<HTMLUListElement>(null)

  useEffect(() => {
    const items = [...list.current!.children]
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) setActive(items.indexOf(entry.target))
      },
      // A thin band across the middle of the window
      { rootMargin: '-48% 0px -48% 0px' },
    )
    items.forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [])

  return (
    <section className="page grid gap-x-16 gap-y-10 pt-20 md:pt-32 lg:grid-cols-[1fr_1.35fr] xl:gap-x-24">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <Heading intro="I can take a feature from the first sketch to the database and back. These are the tools I do it with.">
          The skills I bring
        </Heading>
        <LayerDiagram active={active} className="mt-6 hidden lg:block" />
      </div>

      <ul ref={list} className="@container lg:-mx-8">
        {skills.map((skill, i) => (
          <li key={skill.title} className="max-lg:border-t max-lg:border-line">
            <Skill {...skill} layer={i} active={i === active} />
          </li>
        ))}
      </ul>
    </section>
  )
}
