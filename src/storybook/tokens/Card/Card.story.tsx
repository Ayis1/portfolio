import { jsx } from '../../jsx'
import type { Story } from '../../types'
import { Card, type CardTone } from './Card'
import { Point } from '../Point/Point'

const base = { tone: 'outlined', padded: true }

export const card: Story = {
  id: 'card',
  name: 'Card',
  about:
    'The surface that larger parts sit on. Outlined on the page, sunken behind other cards, and raised when it floats above the rest.',
  controls: [
    { name: 'tone', label: 'Tone', type: 'choice', options: ['outlined', 'sunken', 'raised'] },
    { name: 'padded', label: 'Padded', type: 'toggle' },
  ],
  states: {
    Outlined: base,
    Sunken: { ...base, tone: 'sunken' },
    Raised: { ...base, tone: 'raised' },
  },
  render: (a) => (
    <Card tone={a.tone as CardTone} padded={Boolean(a.padded)} className="w-full max-w-md overflow-hidden">
      <Point as="p" title="Anything can go in here">
        The card only decides the surface, the corners and the space around.
      </Point>
    </Card>
  ),
  code: (a) => jsx('Card', a, '{children}'),
}
