import { skills } from '../../../content'
import { jsx } from '../../jsx'
import type { Story } from '../../types'
import { Skill } from './Skill'

const base = { group: skills[0].title, active: true, pointer: false }

export const skill: Story = {
  id: 'skill',
  name: 'Skill',
  about: 'A group of skills, with the names that matter most in large type. The mark tells which layer it belongs to.',
  uses: ['layer-mark'],
  controls: [
    { name: 'group', label: 'Group', type: 'choice', options: skills.map((s) => s.title) },
    { name: 'active', label: 'Active', type: 'toggle', hint: 'The one the diagram shows' },
    { name: 'pointer', label: 'Active on hover', type: 'toggle', hint: 'Off on this site, where scrolling decides', when: (a) => !a.active || Boolean(a.pointer) },
  ],
  states: {
    Active: base,
    Resting: { ...base, active: false },
    'All layers': { ...base, group: skills[3].title },
  },
  render: (a, set) => {
    const i = Math.max(0, skills.findIndex((s) => s.title === a.group))
    return (
      <div className="@container w-full max-w-2xl">
        <Skill
          {...skills[i]}
          layer={i}
          active={Boolean(a.active)}
          onPoint={a.pointer ? () => set('active', true) : undefined}
        />
      </div>
    )
  },
  code: ({ group, active, pointer }) =>
    jsx('Skill', {
      title: group,
      main: '{main}',
      more: '{more}',
      body: '{body}',
      layer: skills.findIndex((s) => s.title === group),
      active,
      onPoint: pointer ? '{activate}' : '',
    }),
}
