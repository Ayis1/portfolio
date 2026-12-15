import { jsx } from '../../jsx'
import type { Story } from '../../types'
import { StatusBadge, type Tone } from './StatusBadge'

const base = { tone: 'success', size: 'large', text: '' }

export const statusBadge: Story = {
  id: 'badge',
  name: 'Status badge',
  about: 'Says how it went at a glance. Each tone has its own symbol, so it never relies on colour alone.',
  uses: ['icon'],
  controls: [
    { name: 'tone', label: 'Tone', type: 'choice', options: ['neutral', 'success', 'error'] },
    { name: 'size', label: 'Size', type: 'choice', options: ['small', 'large'] },
    { name: 'text', label: 'Text instead of the icon', type: 'text', maxLength: 4 },
  ],
  states: {
    Success: base,
    Error: { ...base, tone: 'error' },
    Neutral: { ...base, tone: 'neutral' },
    'With text': { ...base, tone: 'neutral', text: 'zip' },
  },
  render: (a) => (
    <StatusBadge tone={a.tone as Tone} size={a.size as 'small' | 'large'}>
      {a.text || undefined}
    </StatusBadge>
  ),
  code: ({ text, ...a }) => jsx('StatusBadge', a, String(text)),
}
