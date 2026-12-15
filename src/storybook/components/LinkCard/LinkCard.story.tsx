import { projects } from '../../../content'
import { jsx } from '../../jsx'
import type { Story } from '../../types'
import { LinkCard } from './LinkCard'

const [platform, website] = projects
const base = {
  title: website.title,
  label: website.role,
  text: website.line,
  wide: false,
  points: false,
}

export const linkCard: Story = {
  id: 'link-card',
  name: 'Link card',
  about:
    'The projects at the top of this page are link cards. It chooses a layout from its own width, so try a wide one on a phone. Point at it, and it comes towards you. This one leads nowhere.',
  uses: ['card', 'screenshot'],
  controls: [
    { name: 'title', label: 'Title', type: 'text', maxLength: 40 },
    { name: 'label', label: 'Label', type: 'text', maxLength: 30 },
    { name: 'text', label: 'Text', type: 'text', maxLength: 160 },
    { name: 'wide', label: 'Wide', type: 'toggle' },
    { name: 'points', label: 'Points', type: 'toggle', hint: 'When there is room beside the picture', when: (a) => Boolean(a.wide) },
  ],
  states: {
    Default: base,
    Wide: { ...base, wide: true, points: true },
  },
  render: (a) => (
    <div className={`grid w-full ${a.wide ? '' : 'max-w-lg'}`}>
      <LinkCard
        image={website.shots[0].src}
        title={String(a.title || 'Title')}
        label={String(a.label)}
        text={String(a.text)}
        wide={Boolean(a.wide)}
        points={a.points ? platform.points.map((p) => p.title) : undefined}
      />
    </div>
  ),
  code: ({ points, ...a }) =>
    jsx('LinkCard', {
      to: '/projects/adtraction-website',
      image: '{shot.src}',
      ...a,
      points: points && a.wide ? '{points}' : '',
    }),
}
