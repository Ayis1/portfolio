import { projects } from '../../../content'
import { jsx } from '../../jsx'
import type { Story } from '../../types'
import { Screenshot } from './Screenshot'

const shots = projects.flatMap((project) => project.shots)
const base = { shot: shots[3].caption, framed: true }

export const screenshot: Story = {
  id: 'screenshot',
  name: 'Screenshot',
  about: 'Keeps its place while it loads, so the text around it never jumps.',
  controls: [
    { name: 'shot', label: 'Picture', type: 'choice', options: shots.slice(0, 6).map((s) => s.caption) },
    { name: 'framed', label: 'Framed', type: 'toggle' },
  ],
  states: { Framed: base, 'Without a frame': { ...base, framed: false } },
  render: (a) => {
    const { src, caption } = shots.find((s) => s.caption === a.shot) ?? shots[0]
    return (
      <div className="w-full max-w-2xl">
        <Screenshot src={src} alt={caption} framed={Boolean(a.framed)} />
      </div>
    )
  },
  code: ({ shot, framed }) => jsx('Screenshot', { src: '{shot.src}', alt: shot, framed }),
}
