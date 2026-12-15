import { projects } from '../../../content'
import { jsx } from '../../jsx'
import type { Story } from '../../types'
import { PreviewList, type PreviewItem } from './PreviewList'

// The same entries as on the front page, but they lead nowhere from here
const items: PreviewItem[] = projects.map((p) => ({
  title: p.title,
  label: p.role,
  text: p.line,
  image: p.shots[0].src,
}))
const base = { screenshots: true, autoPlay: false }

export const previewList: Story = {
  id: 'preview-list',
  name: 'Preview list',
  about:
    'One entry opens at a time, and the picture follows. On a phone it is a row of cards to swipe through. On the front page it plays by itself until someone reaches for it.',
  uses: ['screenshot'],
  wide: true,
  controls: [
    { name: 'screenshots', label: 'Screenshots', type: 'toggle' },
    { name: 'autoPlay', label: 'Plays by itself', type: 'toggle', hint: 'Until the pointer or the keyboard reaches it' },
  ],
  states: {
    'With screenshots': base,
    'Without screenshots': { ...base, screenshots: false },
    'Plays by itself': { ...base, autoPlay: true },
  },
  render: (a) => (
    // A new key starts it over when it is told to play
    <PreviewList key={String(a.autoPlay)} items={items} screenshots={Boolean(a.screenshots)} autoPlay={Boolean(a.autoPlay)} />
  ),
  code: (a) => jsx('PreviewList', { items: '{projects}', ...a }),
}
