import { jsx } from '../../jsx'
import type { Story } from '../../types'
import { Shortcut } from './Shortcut'

export const shortcut: Story = {
  id: 'shortcut',
  name: 'Shortcut',
  about:
    'Write keys with a plus between them, like ctrl+f or shift+enter. "mod" becomes ⌘ on a Mac and Ctrl on everything else.',
  controls: [{ name: 'keys', label: 'Keys', type: 'text', maxLength: 24 }],
  states: {
    Find: { keys: 'mod+F' },
    'Three keys': { keys: 'mod+shift+P' },
    'On a Mac': { keys: '⌘K' },
    'One key': { keys: 'esc' },
  },
  render: (a) => <Shortcut keys={String(a.keys || 'mod+K')} />,
  code: (a) => jsx('Shortcut', a),
}
