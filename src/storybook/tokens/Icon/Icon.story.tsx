import { jsx } from '../../jsx'
import type { Story } from '../../types'
import { Icon, iconNames, type IconName } from './Icon'
import { IconButton } from '../IconButton/IconButton'

const base = { name: 'download', size: 72, strokeWidth: 2.2 }

export const icon: Story = {
  id: 'icon',
  name: 'Icon',
  about: 'All of them are drawn on the same grid, and most act out what they do when you point at them.',
  controls: [
    { name: 'size', label: 'Size', type: 'range', min: 16, max: 120, step: 4, unit: ' px' },
    { name: 'strokeWidth', label: 'Line', type: 'range', min: 1, max: 4, step: 0.2 },
  ],
  states: {
    Default: base,
    Small: { ...base, name: 'search', size: 20 },
    Thin: { ...base, name: 'globe', strokeWidth: 1.2 },
    Bold: { ...base, name: 'check', strokeWidth: 3.6 },
  },
  render: (a, set) => (
    <div className="grid w-full max-w-lg justify-items-center gap-8">
      <div className="group/act grid size-36 place-items-center">
        <span style={{ width: Number(a.size) }}>
          <Icon
            name={a.name as IconName}
            strokeWidth={Number(a.strokeWidth)}
            className="aspect-square w-full"
          />
        </span>
      </div>
      <div role="group" aria-label="Icons" className="flex flex-wrap justify-center gap-1">
        {iconNames.map((name) => (
          <IconButton
            key={name}
            icon={name}
            label={name}
            aria-pressed={name === a.name}
            className={name === a.name ? 'bg-sunken text-text!' : ''}
            onClick={() => set('name', name)}
          />
        ))}
      </div>
    </div>
  ),
  code: ({ name, size, strokeWidth }) =>
    jsx('Icon', { name, strokeWidth, className: `size-[${size}px]` }),
}
