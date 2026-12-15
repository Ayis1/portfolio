import { jsx } from '../../jsx'
import type { Story } from '../../types'
import { ProgressBar } from './ProgressBar'

const base = { label: 'Upload', value: 64, tone: 'accent', size: 'medium' }

export const progressBar: Story = {
  id: 'progress',
  name: 'Progress bar',
  about: 'As simple as it gets. The label is read aloud, and the bar glides to its new value.',
  controls: [
    { name: 'label', label: 'Label, read aloud', type: 'text', maxLength: 30 },
    { name: 'value', label: 'Value', type: 'range', min: 0, max: 100, unit: '%' },
    { name: 'tone', label: 'Tone', type: 'choice', options: ['accent', 'bad'] },
    { name: 'size', label: 'Size', type: 'choice', options: ['small', 'medium'] },
  ],
  states: {
    'On the way': base,
    Full: { ...base, value: 100 },
    Failed: { ...base, value: 38, tone: 'bad' },
  },
  render: (a) => (
    <div className="w-full max-w-md">
      <ProgressBar
        label={String(a.label || 'Progress')}
        value={Number(a.value)}
        tone={a.tone as 'accent' | 'bad'}
        size={a.size as 'small' | 'medium'}
      />
    </div>
  ),
  code: (a) => jsx('ProgressBar', a),
}
