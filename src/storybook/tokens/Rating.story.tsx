import { jsx } from '../jsx'
import type { Args, Story } from '../types'
import { Rating, type RatingSize } from './Rating'

const base = {
  label: 'How was it?',
  value: 4,
  max: 5,
  size: 'medium',
  inWords: true,
  readOnly: false,
}
const valueOf = (a: Args) => Math.min(Number(a.value), Number(a.max))

export const rating: Story = {
  id: 'rating',
  name: 'Rating',
  about: 'Hover to preview a score and click to set it. Click the same star again to clear it.',
  controls: [
    { name: 'label', label: 'Label', type: 'text', maxLength: 32 },
    { name: 'max', label: 'Stars', type: 'range', min: 3, max: 10 },
    { name: 'size', label: 'Size', type: 'choice', options: ['small', 'medium', 'large'] },
    { name: 'inWords', label: 'Score in words', type: 'toggle' },
    { name: 'readOnly', label: 'Read only', type: 'toggle' },
  ],
  states: {
    Rated: base,
    Empty: { ...base, value: 0 },
    'Read only': { ...base, value: 3, size: 'small', inWords: false, readOnly: true },
  },
  render: (a, set) => (
    <Rating
      label={String(a.label || 'Label')}
      value={valueOf(a)}
      max={Number(a.max)}
      size={a.size as RatingSize}
      inWords={Boolean(a.inWords)}
      readOnly={Boolean(a.readOnly)}
      onChange={(value) => set('value', value)}
    />
  ),
  code: (a) => jsx('Rating', { ...a, value: valueOf(a) }),
}
