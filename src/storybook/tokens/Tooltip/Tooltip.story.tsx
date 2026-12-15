import { jsx } from '../../jsx'
import type { Story } from '../../types'
import { Button } from '../Button/Button'
import { Tooltip, type TooltipOptions } from './Tooltip'

const base = { text: 'Saves your changes, and keeps the page open', side: 'top', align: 'center', delay: 400, open: false }

export const tooltip: Story = {
  id: 'tooltip',
  name: 'Tooltip',
  about: 'Point at the button and wait a moment. It shows when the button is reached with the keyboard too.',
  controls: [
    { name: 'text', label: 'Text', type: 'text', maxLength: 80 },
    { name: 'side', label: 'Side', type: 'choice', options: ['top', 'bottom'] },
    { name: 'align', label: 'Align', type: 'choice', options: ['start', 'center', 'end'] },
    { name: 'delay', label: 'Delay', type: 'range', min: 0, max: 1500, step: 100, unit: ' ms', when: (a) => !a.open },
    { name: 'open', label: 'Keep it open', type: 'toggle', hint: 'To see the changes without pointing' },
  ],
  states: {
    Default: base,
    Below: { ...base, side: 'bottom', open: true },
    'At the end': { ...base, side: 'bottom', align: 'end', open: true, text: 'Lines up with the right edge, for buttons near the edge of the screen' },
  },
  render: (a) => (
    <div className="py-16">
      <Tooltip
        text={String(a.text || 'Tooltip')}
        side={a.side as TooltipOptions['side']}
        align={a.align as TooltipOptions['align']}
        delay={Number(a.delay)}
        open={Boolean(a.open)}
      >
        <Button variant="secondary">Point at me</Button>
      </Tooltip>
    </div>
  ),
  code: ({ text, ...a }) => jsx('Tooltip', { text, ...a }, '<Button>Save</Button>'),
}
