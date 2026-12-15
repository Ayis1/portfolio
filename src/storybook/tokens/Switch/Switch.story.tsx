import { jsx } from '../../jsx'
import type { Story } from '../../types'
import { Switch } from './Switch'

const base = {
  label: 'Weekly summary',
  description: 'An email every Monday morning.',
  size: 'medium',
  side: 'right',
  checked: true,
  disabled: false,
}

export const switchStory: Story = {
  id: 'switch',
  name: 'Switch',
  about: 'The whole row is the target. Point at it, and the knob leans the way it will go.',
  controls: [
    { name: 'label', label: 'Label', type: 'text', maxLength: 32 },
    { name: 'description', label: 'Description', type: 'text', maxLength: 80 },
    { name: 'size', label: 'Size', type: 'choice', options: ['small', 'medium'] },
    { name: 'side', label: 'Side', type: 'choice', options: ['left', 'right'] },
    { name: 'checked', label: 'On', type: 'toggle' },
    { name: 'disabled', label: 'Disabled', type: 'toggle' },
  ],
  states: {
    On: base,
    Off: { ...base, checked: false },
    Small: { ...base, size: 'small', side: 'left', description: '' },
    Disabled: {
      ...base,
      checked: false,
      disabled: true,
      description: 'Add an email address to turn this on.',
    },
  },
  render: (a, set) => (
    <div className="w-full max-w-md">
      <Switch
        label={String(a.label || 'Label')}
        description={String(a.description)}
        size={a.size as 'small' | 'medium'}
        side={a.side as 'left' | 'right'}
        checked={Boolean(a.checked)}
        disabled={Boolean(a.disabled)}
        onChange={(value) => set('checked', value)}
      />
    </div>
  ),
  code: (a) => jsx('Switch', a),
}
