import { useEffect, useState } from 'react'
import { jsx } from '../../jsx'
import type { Args, Story } from '../../types'
import { Button, ButtonLink, type ButtonSize, type ButtonStatus, type ButtonVariant } from './Button'
import type { IconName } from '../Icon/Icon'

/** Plays loading and done when the button is pressed, like a real request would. */
export function ButtonDemo({ args }: { args: Args }) {
  const [pressed, setPressed] = useState<ButtonStatus>('idle')
  useEffect(() => {
    if (pressed === 'idle') return
    const timer = setTimeout(() => setPressed(pressed === 'loading' ? 'done' : 'idle'), 1300)
    return () => clearTimeout(timer)
  }, [pressed])
  const shared = {
    variant: args.variant as ButtonVariant,
    size: args.size as ButtonSize,
    status: args.status === 'idle' ? pressed : (args.status as ButtonStatus),
    icon: args.icon === 'none' ? undefined : (args.icon as IconName),
    fullWidth: Boolean(args.fullWidth),
    disabled: Boolean(args.disabled),
    tooltip: args.tooltip ? String(args.tooltip) : undefined,
    children: args.label || 'Button',
  }
  // Every control works the same way on a link
  if (args.link) return <ButtonLink to="/projects?component=button#storybook" iconAfter="next" {...shared} />
  return <Button {...shared} onClick={() => setPressed('loading')} />
}

export const buttonArgs = {
  label: 'Save changes',
  variant: 'primary',
  size: 'large',
  icon: 'none',
  status: 'idle',
  link: false,
  tooltip: '',
  fullWidth: false,
  disabled: false,
}

export const button: Story = {
  id: 'button',
  name: 'Button',
  uses: ['icon', 'tooltip'],
  about: 'Press it. The width holds still while it loads, so the page around it does too.',
  controls: [
    { name: 'label', label: 'Label', type: 'text', maxLength: 24 },
    {
      name: 'variant',
      label: 'Variant',
      type: 'choice',
      options: ['primary', 'secondary', 'quiet', 'danger'],
    },
    { name: 'size', label: 'Size', type: 'choice', options: ['small', 'medium', 'large'] },
    { name: 'icon', label: 'Icon', type: 'choice', options: ['none', 'plus', 'download', 'trash'] },
    { name: 'status', label: 'Status', type: 'choice', options: ['idle', 'loading', 'done'] },
    { name: 'tooltip', label: 'Tooltip', type: 'text', maxLength: 80 },
    { name: 'link', label: 'Link', type: 'toggle', hint: 'Looks the same, but leads to a page' },
    { name: 'fullWidth', label: 'Full width', type: 'toggle' },
    { name: 'disabled', label: 'Disabled', type: 'toggle' },
  ],
  states: {
    Primary: buttonArgs,
    Secondary: { ...buttonArgs, label: 'Download', variant: 'secondary', icon: 'download' },
    Quiet: { ...buttonArgs, label: 'Not now', variant: 'quiet' },
    'With a tooltip': { ...buttonArgs, label: 'Publish', tooltip: 'Anyone with the link can see it' },
    Link: { ...buttonArgs, label: 'See my work', link: true },
    Danger: { ...buttonArgs, label: 'Delete page', variant: 'danger', icon: 'trash' },
    Loading: { ...buttonArgs, status: 'loading' },
    Done: { ...buttonArgs, status: 'done' },
    Disabled: { ...buttonArgs, disabled: true },
    'Disabled link': { ...buttonArgs, label: 'See my work', link: true, disabled: true },
  },
  render: (a) => <ButtonDemo args={a} />,
  code: ({ label, link, ...a }) =>
    link
      ? jsx('ButtonLink', { to: '/projects', ...a, iconAfter: 'next' }, String(label || 'Button'))
      : jsx('Button', a, String(label || 'Button')),
}
