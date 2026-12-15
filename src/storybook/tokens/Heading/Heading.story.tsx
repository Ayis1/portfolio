import { jsx } from '../../jsx'
import type { Story } from '../../types'
import { Heading, type HeadingSize } from './Heading'

const base = {
  text: 'Good design deserves a frontend to match',
  size: 'title',
  intro: 'I build the parts people touch, and the systems behind them.',
}

export const heading: Story = {
  id: 'heading',
  name: 'Heading',
  about:
    'Opens every page and section on this site. The size follows the window, and the lines are kept about equally long.',
  controls: [
    { name: 'text', label: 'Text', type: 'text', maxLength: 60 },
    { name: 'intro', label: 'Intro', type: 'text', maxLength: 120 },
    { name: 'size', label: 'Size', type: 'choice', options: ['display', 'title', 'small'] },
  ],
  states: {
    Title: base,
    Display: { ...base, size: 'display', text: 'Projects & skills' },
    Small: { ...base, size: 'small', text: 'What happens after the click' },
    'On its own': { ...base, intro: '' },
  },
  render: (a) => (
    <div className="w-full max-w-3xl">
      {/* Only a sample, so it stays out of the page's own outline */}
      <Heading as="p" size={a.size as HeadingSize} intro={String(a.intro)}>
        {a.text || 'Heading'}
      </Heading>
    </div>
  ),
  code: ({ text, size, intro }) => jsx('Heading', { size, intro }, String(text || 'Heading')),
}
