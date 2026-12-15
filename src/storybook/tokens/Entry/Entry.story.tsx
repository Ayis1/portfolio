import { jsx } from '../../jsx'
import type { Story } from '../../types'
import { Entry, type EntrySize } from './Entry'

const base = {
  when: '2017 to 2019',
  where: 'AP degree in computer science',
  what: 'University College of Northern Denmark',
  body: 'How software is built and designed, from architecture to distributed programming and networks. This is where it started.',
  size: 'medium',
}

export const entry: Story = {
  id: 'entry',
  name: 'Entry',
  about: 'One stop on the way. The About page is built from these, with the large one for the main part.',
  controls: [
    { name: 'when', label: 'When', type: 'text', maxLength: 40 },
    { name: 'where', label: 'Where', type: 'text', maxLength: 50 },
    { name: 'what', label: 'What', type: 'text', maxLength: 50 },
    { name: 'body', label: 'Text', type: 'text', maxLength: 200 },
    { name: 'size', label: 'Size', type: 'choice', options: ['medium', 'large'] },
  ],
  states: {
    Medium: base,
    Large: {
      ...base,
      size: 'large',
      when: 'February 2023 to August 2026',
      where: 'Adtraction',
      what: 'Full-stack developer',
      body: 'This is where I became the developer I am.',
    },
  },
  render: (a) => (
    <div className="w-full max-w-lg">
      <Entry
        as="p"
        when={String(a.when)}
        where={String(a.where)}
        what={String(a.what)}
        body={String(a.body)}
        size={a.size as EntrySize}
      />
    </div>
  ),
  code: (a) => jsx('Entry', a),
}
