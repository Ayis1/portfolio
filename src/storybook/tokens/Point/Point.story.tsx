import { jsx } from '../../jsx'
import type { Story } from '../../types'
import { Point } from './Point'

const base = {
  title: 'Build the integration',
  text: 'Every client has their own fields, formats and rules, and all of them have to be right.',
  mark: 'line',
  number: 2,
  beside: false,
}
const markOf = (mark: unknown, number: unknown) =>
  mark === 'line' ? 'line' : mark === 'number' ? Number(number) : undefined

export const point: Story = {
  id: 'point',
  name: 'Point',
  about: 'A short title with a few words about it. The numbers are only for things that happen in order.',
  controls: [
    { name: 'title', label: 'Title', type: 'text', maxLength: 40 },
    { name: 'text', label: 'Text', type: 'text', maxLength: 140 },
    { name: 'mark', label: 'Mark', type: 'choice', options: ['none', 'line', 'number'] },
    { name: 'number', label: 'Number', type: 'range', min: 1, max: 9, when: (a) => a.mark === 'number' },
    { name: 'beside', label: 'Number beside the words', type: 'toggle', when: (a) => a.mark === 'number' },
  ],
  states: {
    'With a line': base,
    'With a number': { ...base, mark: 'number' },
    'Number beside': { ...base, mark: 'number', beside: true },
    Plain: { ...base, mark: 'none' },
  },
  render: (a) => (
    <div className="w-full max-w-sm">
      <Point as="p" title={String(a.title || 'Title')} mark={markOf(a.mark, a.number)} beside={Boolean(a.beside)}>
        {a.text}
      </Point>
    </div>
  ),
  code: ({ title, text, mark, number, beside }) =>
    jsx('Point', { title, mark: markOf(mark, number) ?? 'none', beside: mark === 'number' && Boolean(beside) }, String(text)),
}
