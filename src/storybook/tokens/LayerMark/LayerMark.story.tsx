import { jsx } from '../../jsx'
import type { Story } from '../../types'
import { LayerMark } from './LayerMark'

const layers = ['Frontend', 'Backend', 'Databases', 'All together']

export const layerMark: Story = {
  id: 'layer-mark',
  name: 'Layer mark',
  about: 'The layer diagram, small enough to sit next to a title. Each skill on this site has one.',
  controls: [
    { name: 'layer', label: 'Layer', type: 'choice', options: layers },
    { name: 'size', label: 'Size', type: 'range', min: 24, max: 160, step: 4, unit: ' px' },
  ],
  states: {
    Frontend: { layer: 'Frontend', size: 96 },
    Databases: { layer: 'Databases', size: 96 },
    'All together': { layer: 'All together', size: 96 },
  },
  render: (a) => <div style={{ height: Number(a.size) }}>
      <LayerMark active={layers.indexOf(String(a.layer))} className="h-full" />
    </div>,
  code: (a) => jsx('LayerMark', { active: layers.indexOf(String(a.layer)), className: `h-[${a.size}px]` }),
}
