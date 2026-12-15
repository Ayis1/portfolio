import { jsx } from '../../jsx'
import type { Story } from '../../types'
import { Select } from './Select'

const cities = ['Aarhus', 'Copenhagen', 'Helsinki', 'Oslo', 'Stockholm']
const base = { label: 'City', value: 'Aarhus', size: 'medium', inline: false, disabled: false }

export const select: Story = {
  id: 'select',
  name: 'Select',
  about: 'Opens above or below, wherever there is room. Works with arrow keys, Enter and Escape.',
  uses: ['icon', 'item'],
  controls: [
    { name: 'label', label: 'Label', type: 'text', maxLength: 24 },
    { name: 'size', label: 'Size', type: 'choice', options: ['small', 'medium'] },
    { name: 'inline', label: 'Label on the same line', type: 'toggle' },
    { name: 'disabled', label: 'Disabled', type: 'toggle' },
  ],
  states: {
    Default: base,
    'On one line': { ...base, size: 'small', inline: true },
    Disabled: { ...base, disabled: true },
  },
  render: (a, set) => (
    <div className="w-full max-w-xs">
      <Select
        label={String(a.label || 'Label')}
        options={cities}
        value={String(a.value)}
        size={a.size as 'small' | 'medium'}
        inline={Boolean(a.inline)}
        disabled={Boolean(a.disabled)}
        onChange={(value) => set('value', value)}
      />
    </div>
  ),
  code: (a) => jsx('Select', { ...a, options: '{cities}', onChange: '{setCity}' }),
}
