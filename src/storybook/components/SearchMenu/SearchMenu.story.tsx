import { useState } from 'react'
import { jsx } from '../../jsx'
import type { Args, Story } from '../../types'
import { SearchMenu, type SearchItem } from './SearchMenu'

const items: SearchItem[] = [
  { label: 'New page', group: 'Create', keys: 'mod+N' },
  { label: 'New folder', group: 'Create', keys: 'mod+shift+N' },
  { label: 'Duplicate this page', group: 'Create', keys: 'mod+D' },
  { label: 'Invite a teammate', group: 'People', keys: 'mod+I' },
  { label: 'See who is online', group: 'People' },
  { label: 'Change the theme', group: 'Settings', keys: 'mod+J' },
  { label: 'Change the language', group: 'Settings' },
  { label: 'Read the guide', group: 'Help', keys: 'F1' },
]

function SearchMenuDemo({ args }: { args: Args }) {
  const [chosen, setChosen] = useState('')
  return (
    <div className="grid w-full grid-cols-1 justify-items-center gap-4">
      <SearchMenu
        label="Search commands"
        items={items}
        placeholder={String(args.placeholder || 'Search')}
        loading={Boolean(args.loading)}
        initialQuery={String(args.initialQuery)}
        grouped={Boolean(args.grouped)}
        shortcuts={Boolean(args.shortcuts)}
        onSelect={(item) => setChosen(item.label)}
      />
      <p aria-live="polite" className="min-h-6 text-soft">
        {chosen && `You chose "${chosen}"`}
      </p>
    </div>
  )
}

const base = {
  placeholder: 'What do you want to do?',
  grouped: true,
  shortcuts: true,
  loading: false,
  initialQuery: '',
}

export const searchMenu: Story = {
  id: 'search',
  name: 'Search menu',
  about: 'Type to filter, move with the arrow keys, choose with Enter and clear with Escape.',
  uses: ['card', 'field', 'item'],
  controls: [
    { name: 'placeholder', label: 'Placeholder', type: 'text', maxLength: 32 },
    { name: 'grouped', label: 'Group headings', type: 'toggle' },
    { name: 'shortcuts', label: 'Keyboard shortcuts', type: 'toggle' },
    { name: 'loading', label: 'Loading', type: 'toggle' },
  ],
  states: {
    Default: base,
    Filtered: { ...base, initialQuery: 'the' },
    'No results': { ...base, initialQuery: 'zebra' },
    Loading: { ...base, loading: true },
  },
  render: (a) => <SearchMenuDemo args={a} />,
  code: (a) => jsx('SearchMenu', { items: '{items}', onSelect: '{run}', ...a }),
}
