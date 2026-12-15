import { jsx } from '../../jsx'
import type { Story } from '../../types'
import { LayerDiagram } from './LayerDiagram'

const layers = ['Frontend', 'Backend', 'Databases', 'All together']

export const layerDiagram: Story = {
  id: 'layer-diagram',
  name: 'Layer diagram',
  about:
    'Interface, services and data, lying on top of each other. Point at a layer to bring it forward. On this site it follows the skills as you scroll.',
  controls: [{ name: 'layer', label: 'Layer', type: 'choice', options: layers }],
  states: {
    Frontend: { layer: 'Frontend' },
    Backend: { layer: 'Backend' },
    'All together': { layer: 'All together' },
  },
  render: (a, set) => (
    <LayerDiagram
      active={layers.indexOf(String(a.layer))}
      onPoint={(layer) => set('layer', layers[layer])}
    />
  ),
  code: (a) => jsx('LayerDiagram', { active: layers.indexOf(String(a.layer)), onPoint: '{setLayer}' }),
}
