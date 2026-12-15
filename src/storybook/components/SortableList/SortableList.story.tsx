import { useState } from 'react'
import { jsx } from '../../jsx'
import type { Args, Story } from '../../types'
import { SortableList } from './SortableList'

export const steps = ['Talk to people', 'Sketch it', 'Build it', 'Test it', 'Launch']

type DemoProps = { args: Args; start?: string[] }

export function SortableListDemo({ args, start = steps }: DemoProps) {
  const [items, setItems] = useState(start)
  return (
    <SortableList
      label="Steps"
      items={items}
      onChange={setItems}
      numbered={Boolean(args.numbered)}
      handleOnly={Boolean(args.handleOnly)}
      disabled={Boolean(args.disabled)}
    />
  )
}

export const sortableList: Story = {
  id: 'sortable',
  name: 'Sortable list',
  about: 'Drag the steps into your own order, or focus a handle and use the arrow keys.',
  uses: ['icon-button'],
  controls: [
    { name: 'numbered', label: 'Numbers', type: 'toggle' },
    { name: 'handleOnly', label: 'Drag by the handle only', type: 'toggle' },
    { name: 'disabled', label: 'Disabled', type: 'toggle' },
  ],
  states: {
    Default: { numbered: true, handleOnly: false, disabled: false },
    'Handle only': { numbered: false, handleOnly: true, disabled: false },
    Disabled: { numbered: true, handleOnly: false, disabled: true },
  },
  render: (a) => <SortableListDemo args={a} />,
  code: (a) => jsx('SortableList', { items: '{steps}', onChange: '{setSteps}', ...a }),
}
