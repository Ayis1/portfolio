import { useId } from 'react'
import { jsx } from '../../jsx'
import type { Args, SetArg, Story } from '../../types'
import { NavItem } from './NavItem'

const pages = [
  { name: 'Projects & skills', icon: 'code' },
  { name: 'About', icon: 'person' },
  { name: 'Contact', icon: 'mail' },
] as const

function Menu({ args, set }: { args: Args; set: SetArg }) {
  // Its own mark, so it never glides over to the menu at the top of the page
  const mark = useId()
  return (
    // It stays one row, like the menu at the top: with too little room it scrolls instead of wrapping
    <nav aria-label="Sample" className="flex max-w-full gap-1 overflow-x-auto rounded-full border border-line p-2 [scrollbar-width:none]">
      {pages.slice(0, Number(args.count)).map(({ name, icon }) => (
        <NavItem
          key={name}
          icon={icon}
          markId={mark}
          current={args.current === name}
          onClick={() => set('current', name)}
        >
          {name}
        </NavItem>
      ))}
    </nav>
  )
}

export const navItem: Story = {
  id: 'nav-item',
  name: 'Nav item',
  about: 'The menu at the top of this page is made of these. Pick another one and the mark glides over.',
  uses: ['icon'],
  controls: [
    { name: 'current', label: 'Current page', type: 'choice', options: ['none', ...pages.map((p) => p.name)] },
    { name: 'count', label: 'Items', type: 'range', min: 1, max: pages.length },
  ],
  states: {
    Default: { current: 'Projects & skills', count: 2 },
    'Three items': { current: 'About', count: 3 },
    'None current': { current: 'none', count: 2 },
  },
  render: (a, set) => <Menu args={a} set={set} />,
  code: ({ current }) =>
    jsx('NavItem', { to: '/projects', icon: 'code' }, String(current === 'none' ? 'Projects & skills' : current)),
}
