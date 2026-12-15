import { Glass } from '../../../components/Glass'
import { projects, repo } from '../../../content'
import { jsx } from '../../jsx'
import type { Story } from '../../types'
import type { IconName } from '../Icon/Icon'
import { IconButton, type IconButtonSize, type IconButtonVariant } from './IconButton'

const base = { icon: 'trash', label: 'Delete', variant: 'plain', size: 'medium', round: false, tooltip: '', disabled: false, link: false }

export const iconButton: Story = {
  id: 'icon-button',
  name: 'Icon button',
  about: 'A button with no room for words. The label is still there for screen readers.',
  uses: ['icon', 'tooltip'],
  controls: [
    {
      name: 'icon',
      label: 'Icon',
      type: 'choice',
      options: ['trash', 'close', 'plus', 'download', 'search', 'moon', 'up', 'eye', 'github'],
    },
    { name: 'label', label: 'Label', type: 'text', maxLength: 30 },
    { name: 'variant', label: 'Variant', type: 'choice', options: ['plain', 'outlined', 'glass', 'floating'] },
    { name: 'size', label: 'Size', type: 'choice', options: ['small', 'medium', 'large'] },
    { name: 'round', label: 'Round', type: 'toggle' },
    { name: 'tooltip', label: 'Tooltip', type: 'text', maxLength: 80 },
    { name: 'link', label: 'Link', type: 'toggle', hint: 'Leads to the code for this site' },
    { name: 'disabled', label: 'Disabled', type: 'toggle' },
  ],
  states: {
    Plain: base,
    Outlined: { ...base, icon: 'moon', label: 'Switch to dark mode', variant: 'outlined' },
    'On glass': { ...base, icon: 'eye', label: 'Show the tokens', variant: 'glass', round: true },
    Floating: { ...base, icon: 'up', label: 'Back to the top', variant: 'floating', size: 'large', round: true },
    'With a tooltip': { ...base, icon: 'download', label: 'Download', variant: 'outlined', tooltip: 'Saves a copy as a PDF' },
    Small: { ...base, icon: 'close', label: 'Close', size: 'small' },
    Link: { ...base, icon: 'github', label: 'See the code on GitHub', variant: 'outlined', size: 'large', link: true },
    Disabled: { ...base, variant: 'outlined', disabled: true },
  },
  render: (a) => {
    const button = (
    <IconButton
      icon={a.icon as IconName}
      label={String(a.label || 'Label')}
      variant={a.variant as IconButtonVariant}
      size={a.size as IconButtonSize}
      round={Boolean(a.round)}
      tooltip={a.tooltip ? String(a.tooltip) : undefined}
      disabled={Boolean(a.disabled)}
      href={a.link ? repo : undefined}
    />
    )
    if (a.variant !== 'glass') return button
    // Glass takes on what is behind it, so it gets something to sit on, like the header does
    return (
      <div className="relative grid h-56 w-full max-w-md place-items-center overflow-hidden rounded-2xl">
        <img src={projects[1].shots[0].src} alt="" className="absolute inset-0 size-full object-cover object-top" />
        <div className="relative isolate flex rounded-full p-2">
          <span className="absolute inset-0 -z-10 rounded-full">
            <Glass />
          </span>
          {button}
        </div>
      </div>
    )
  },
  code: ({ link, ...a }) => jsx('IconButton', { ...a, href: link ? repo : '' }),
}
