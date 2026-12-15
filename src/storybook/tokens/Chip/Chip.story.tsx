import { jsx } from '../../jsx'
import type { Story } from '../../types'
import { Chip, type ChipSize } from './Chip'

const base = { label: 'Design tokens', selected: false, size: 'medium', disabled: false }

export const chip: Story = {
  id: 'chip',
  name: 'Chip',
  about: 'A small choice. The states right below are chips, and so are the links to related stories.',
  controls: [
    { name: 'label', label: 'Label', type: 'text', maxLength: 24 },
    { name: 'size', label: 'Size', type: 'choice', options: ['small', 'medium'] },
    { name: 'selected', label: 'Selected', type: 'toggle' },
    { name: 'disabled', label: 'Disabled', type: 'toggle' },
  ],
  states: {
    Default: base,
    Selected: { ...base, selected: true },
    Small: { ...base, size: 'small' },
    Disabled: { ...base, disabled: true },
  },
  render: (a, set) => (
    <Chip
      size={a.size as ChipSize}
      selected={Boolean(a.selected)}
      disabled={Boolean(a.disabled)}
      onClick={() => set('selected', !a.selected)}
    >
      {a.label || 'Chip'}
    </Chip>
  ),
  code: ({ label, ...a }) => jsx('Chip', a, String(label || 'Chip')),
}
