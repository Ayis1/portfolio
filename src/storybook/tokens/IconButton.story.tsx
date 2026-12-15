import { jsx } from '../jsx'
import type { Story } from '../types'
import type { IconName } from './Icon'
import { IconButton, type IconButtonSize, type IconButtonVariant } from './IconButton'

const base = { icon: 'trash', label: 'Delete', variant: 'plain', size: 'medium', round: false, tooltip: '', disabled: false }

export const iconButton: Story = {
  id: 'icon-button',
  name: 'Icon button',
  about: 'A button with no room for words. The label is still there for screen readers.',
  uses: ['icon', 'tooltip'],
  controls: [
    {
      name: 'icon',
      label: 'Icon',
      type: 'choice',
      options: ['trash', 'close', 'plus', 'download', 'search', 'moon', 'up'],
    },
    { name: 'label', label: 'Label', type: 'text', maxLength: 30 },
    { name: 'variant', label: 'Variant', type: 'choice', options: ['plain', 'outlined', 'glass', 'floating'] },
    { name: 'size', label: 'Size', type: 'choice', options: ['small', 'medium', 'large'] },
    { name: 'round', label: 'Round', type: 'toggle' },
    { name: 'tooltip', label: 'Tooltip', type: 'text', maxLength: 80 },
    { name: 'disabled', label: 'Disabled', type: 'toggle' },
  ],
  states: {
    Plain: base,
    Outlined: { ...base, icon: 'moon', label: 'Switch to dark mode', variant: 'outlined' },
    'On glass': { ...base, icon: 'eye', label: 'Show the tokens', variant: 'glass', round: true },
    Floating: { ...base, icon: 'up', label: 'Back to the top', variant: 'floating', size: 'large', round: true },
    'With a tooltip': { ...base, icon: 'download', label: 'Download', variant: 'outlined', tooltip: 'Saves a copy as a PDF' },
    Small: { ...base, icon: 'close', label: 'Close', size: 'small' },
    Disabled: { ...base, variant: 'outlined', disabled: true },
  },
  render: (a) => (
    <IconButton
      icon={a.icon as IconName}
      label={String(a.label || 'Label')}
      variant={a.variant as IconButtonVariant}
      size={a.size as IconButtonSize}
      round={Boolean(a.round)}
      tooltip={a.tooltip ? String(a.tooltip) : undefined}
      disabled={Boolean(a.disabled)}
    />
  ),
  code: (a) => jsx('IconButton', a),
}
