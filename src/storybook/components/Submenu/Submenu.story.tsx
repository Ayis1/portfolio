import { useState } from 'react'
import { jsx } from '../../jsx'
import type { Args, Story } from '../../types'
import { Submenu, type SubmenuItem } from './Submenu'

const items: SubmenuItem[] = [
  { id: 'theme', label: 'Theme', icon: 'sun', options: ['System', 'Light', 'Dark'] },
  { id: 'size', label: 'Text size', icon: 'text', options: ['Small', 'Medium', 'Large', 'Huge'] },
  { id: 'language', label: 'Language', icon: 'globe', options: ['Dansk', 'English', 'Suomi'] },
  { id: 'out', label: 'Sign out', icon: 'exit', danger: true },
]

export function SubmenuDemo({ args }: { args: Args }) {
  const [values, setValues] = useState<Record<string, string>>({
    theme: 'System',
    size: 'Medium',
    language: 'English',
  })
  const [news, setNews] = useState('')
  return (
    <div className="flex min-h-62 w-full flex-col items-center">
      <Submenu
        label="Settings"
        items={items}
        values={values}
        icons={Boolean(args.icons)}
        showValues={Boolean(args.showValues)}
        initialOpen={String(args.open)}
        onChange={(id, option) => setValues((all) => ({ ...all, [id]: option }))}
        onSelect={() => setNews('This is where you would be signed out.')}
      />
      <p aria-live="polite" className="mt-4 text-center text-soft empty:mt-0">
        {news}
      </p>
    </div>
  )
}

export const submenu: Story = {
  id: 'submenu',
  name: 'Submenu',
  about:
    'Each choice opens a level of its own, in the same place. Arrow keys go up, down, in and out.',
  uses: ['item'],
  controls: [
    { name: 'icons', label: 'Icons', type: 'toggle' },
    { name: 'showValues', label: 'Show the current choice', type: 'toggle' },
  ],
  states: {
    'Top level': { icons: true, showValues: true, open: '' },
    'One level in': { icons: true, showValues: true, open: 'size' },
    Plain: { icons: false, showValues: false, open: '' },
  },
  render: (a) => <SubmenuDemo args={a} />,
  code: ({ icons, showValues, open }) =>
    jsx('Submenu', {
      label: 'Settings',
      items: '{items}',
      values: '{values}',
      onChange: '{setValue}',
      onSelect: '{run}',
      initialOpen: open,
      // Both are on by default, so only "off" needs writing
      icons: icons ? '' : '{false}',
      showValues: showValues ? '' : '{false}',
    }),
}
