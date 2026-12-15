import { jsx } from '../../jsx'
import type { Story } from '../../types'
import type { IconName } from '../Icon/Icon'
import { MenuItem } from './MenuItem'

const base = {
  label: 'Language',
  icon: 'globe',
  detail: 'English',
  shortcut: '',
  leadsOn: true,
  checked: false,
  danger: false,
  disabled: false,
}

export const menuItem: Story = {
  id: 'item',
  name: 'Menu item',
  about: 'One row in a menu. Change it here, and it changes in every menu on the site.',
  uses: ['icon', 'shortcut'],
  controls: [
    { name: 'label', label: 'Label', type: 'text', maxLength: 28 },
    {
      name: 'icon',
      label: 'Icon',
      type: 'choice',
      options: ['none', 'search', 'globe', 'text', 'sun', 'trash', 'exit'],
    },
    { name: 'detail', label: 'Detail', type: 'text', maxLength: 16 },
    { name: 'shortcut', label: 'Shortcut, like ctrl+f', type: 'text', maxLength: 24 },
    { name: 'leadsOn', label: 'Leads to a submenu', type: 'toggle' },
    { name: 'checked', label: 'Checked', type: 'toggle' },
    { name: 'danger', label: 'Danger', type: 'toggle' },
    { name: 'disabled', label: 'Disabled', type: 'toggle' },
  ],
  states: {
    'With a submenu': base,
    Shortcut: {
      ...base,
      label: 'Find on this page',
      icon: 'search',
      detail: '',
      shortcut: 'mod+F',
      leadsOn: false,
    },
    Checked: { ...base, label: 'Medium', icon: 'none', detail: '', leadsOn: false, checked: true },
    Danger: { ...base, label: 'Delete', icon: 'trash', detail: '', leadsOn: false, danger: true },
  },
  render: (a) => (
    <div className="w-full max-w-xs rounded-2xl border border-line p-1.5 text-lg">
      <MenuItem
        icon={a.icon === 'none' ? undefined : (a.icon as IconName)}
        detail={String(a.detail)}
        shortcut={String(a.shortcut)}
        leadsOn={Boolean(a.leadsOn)}
        checked={Boolean(a.checked)}
        danger={Boolean(a.danger)}
        disabled={Boolean(a.disabled)}
      >
        {a.label || 'Label'}
      </MenuItem>
    </div>
  ),
  code: ({ label, ...a }) => jsx('MenuItem', a, String(label || 'Label')),
}
