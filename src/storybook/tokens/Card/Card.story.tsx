import { jsx } from '../../jsx'
import type { Story } from '../../types'
import { Card, type CardTone } from './Card'
import { Point } from '../Point/Point'
import { projects } from '../../../content'

const base = { tone: 'outlined', padded: true }

export const card: Story = {
  id: 'card',
  name: 'Card',
  about:
    'The surface that larger parts sit on. Outlined on the page, sunken behind other cards, and raised when it floats above the rest.',
  controls: [
    { name: 'tone', label: 'Tone', type: 'choice', options: ['outlined', 'sunken', 'raised'] },
    { name: 'padded', label: 'Padded', type: 'toggle', hint: 'Off for a picture that runs to the edges' },
  ],
  states: {
    Outlined: base,
    Sunken: { ...base, tone: 'sunken' },
    Raised: { ...base, tone: 'raised' },
    'Picture to the edges': { ...base, padded: false },
  },
  render: (a) => {
    const words = (
      <Point as="p" title="Anything can go in here">
        The card only decides the surface, the corners and the space around.
      </Point>
    )
    return (
      <Card tone={a.tone as CardTone} padded={Boolean(a.padded)} className="w-full max-w-md overflow-hidden">
        {a.padded ? (
          words
        ) : (
          // Without its own space, the picture meets the corners and the words bring their own
          <>
            <img src={projects[1].shots[0].src} alt="" className="aspect-[16/9] w-full object-cover object-top" />
            <div className="p-6 md:p-8">{words}</div>
          </>
        )}
      </Card>
    )
  },
  code: (a) => jsx('Card', a, '{children}'),
}
