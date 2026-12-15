import { jsx } from '../../jsx'
import type { Args, Story } from '../../types'
import { ChipGroup } from './ChipGroup'

const options = ['Everything', 'Frontend', 'Backend', 'Databases', 'Ways of working']
const base = { value: 'Frontend', count: 4, oneLine: false }
const shown = (a: Args) => (options.slice(0, Number(a.count)).includes(String(a.value)) ? String(a.value) : '')

export const chipGroup: Story = {
  id: 'chips',
  name: 'Chip group',
  about:
    'A few choices, all in sight. It picks the client on the About page, and the state of every story here.',
  uses: ['chip'],
  controls: [
    { name: 'value', label: 'Chosen', type: 'choice', options: ['none', ...options] },
    { name: 'count', label: 'Choices', type: 'range', min: 2, max: options.length },
    { name: 'oneLine', label: 'One line', type: 'toggle', hint: 'Scrolls sideways when it runs out of room' },
  ],
  states: {
    Default: base,
    'Many on one line': { ...base, count: 5, oneLine: true },
    'None chosen': { ...base, value: 'none' },
  },
  render: (a, set) => (
    <div className="grid w-full max-w-lg justify-items-center">
      <ChipGroup
        label="Skills"
        options={options.slice(0, Number(a.count))}
        // With fewer choices the chosen one can drop out, and then none is chosen
        value={shown(a)}
        onChange={(value) => set('value', value)}
        oneLine={Boolean(a.oneLine)}
        // Room for the shadow of a lifted chip
        className={a.oneLine ? 'max-w-full px-1 pt-1 pb-5' : 'justify-center'}
      />
    </div>
  ),
  code: (a) =>
    jsx('ChipGroup', { label: 'Skills', options: '{skills}', value: shown(a), oneLine: a.oneLine, onChange: '{setSkill}' }),
}
