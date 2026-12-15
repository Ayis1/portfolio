import { jsx } from '../../jsx'
import type { Args, Story } from '../../types'
import { Slider } from './Slider'

const base = {
  label: 'Volume',
  value: 60,
  max: 100,
  step: '1',
  unit: '%',
  ticks: false,
  disabled: false,
}
/** The value has to follow when the maximum is lowered. */
const valueOf = (a: Args) => Math.min(Number(a.value), Number(a.max))
/** A percent sign sits right after the number, other units a space away. */
const unitOf = (a: Args) => (a.unit === 'none' ? '' : a.unit === '%' ? '%' : ` ${a.unit}`)

export const slider: Story = {
  id: 'slider',
  name: 'Slider',
  about: 'Drag it, click the track or use the arrow keys.',
  controls: [
    { name: 'label', label: 'Label', type: 'text', maxLength: 24 },
    { name: 'max', label: 'Maximum', type: 'range', min: 10, max: 200, step: 10 },
    { name: 'step', label: 'Step', type: 'choice', options: ['1', '5', '10'] },
    { name: 'unit', label: 'Unit', type: 'choice', options: ['none', '%', 'MB', 'px'] },
    { name: 'ticks', label: 'Marks', type: 'toggle', hint: 'For 20 steps or fewer', when: (a) => Number(a.max) / Number(a.step) <= 20 },
    { name: 'disabled', label: 'Disabled', type: 'toggle' },
  ],
  states: {
    Default: base,
    'With steps': { ...base, label: 'Brightness', step: '10', ticks: true },
    Disabled: { ...base, disabled: true },
  },
  render: (a, set) => (
    <div className="w-full max-w-md">
      <Slider
        label={String(a.label || 'Label')}
        value={valueOf(a)}
        max={Number(a.max)}
        step={Number(a.step)}
        unit={unitOf(a)}
        ticks={Boolean(a.ticks)}
        disabled={Boolean(a.disabled)}
        onChange={(value) => set('value', value)}
      />
    </div>
  ),
  code: (a) => jsx('Slider', { ...a, value: valueOf(a), step: Number(a.step), unit: unitOf(a) }),
}
