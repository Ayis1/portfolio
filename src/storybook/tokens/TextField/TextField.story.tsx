import { jsx } from '../../jsx'
import type { Story } from '../../types'
import type { IconName } from '../Icon/Icon'
import { TextField } from './TextField'

const base = {
  label: 'Display name',
  type: 'text',
  icon: 'none',
  value: '',
  placeholder: 'What should we call you?',
  hint: 'Everyone on your team can see this.',
  error: '',
  maxLength: 30,
  counter: true,
  disabled: false,
}

export const textField: Story = {
  id: 'field',
  name: 'Text field',
  about: 'Every text input on this site, from the login form to the controls below.',
  uses: ['icon', 'icon-button'],
  controls: [
    { name: 'label', label: 'Label', type: 'text', maxLength: 32 },
    { name: 'type', label: 'Type', type: 'choice', options: ['text', 'password'] },
    { name: 'icon', label: 'Icon', type: 'choice', options: ['none', 'mail', 'lock', 'search', 'globe'] },
    { name: 'placeholder', label: 'Placeholder', type: 'text', maxLength: 40 },
    { name: 'hint', label: 'Hint', type: 'text', maxLength: 60 },
    { name: 'error', label: 'Error', type: 'text', maxLength: 60 },
    { name: 'maxLength', label: 'Longest text', type: 'range', min: 5, max: 60 },
    { name: 'counter', label: 'Counter', type: 'toggle' },
    { name: 'disabled', label: 'Disabled', type: 'toggle' },
  ],
  states: {
    Empty: base,
    Filled: { ...base, value: 'Sam from support' },
    Password: {
      ...base,
      label: 'New password',
      type: 'password',
      icon: 'lock',
      value: 'example',
      placeholder: 'At least 8 characters',
      hint: 'Longer is stronger.',
      counter: false,
    },
    Error: { ...base, value: 'admin', error: 'That name is taken. Try another one.' },
    Disabled: { ...base, value: 'Sam from support', disabled: true },
  },
  render: (a, set) => (
    <div className="w-full max-w-md">
      <TextField
        label={String(a.label || 'Label')}
        type={String(a.type)}
        icon={a.icon === 'none' ? undefined : (a.icon as IconName)}
        value={String(a.value).slice(0, Number(a.maxLength))}
        placeholder={String(a.placeholder)}
        hint={String(a.hint)}
        error={String(a.error)}
        maxLength={Number(a.maxLength)}
        counter={Boolean(a.counter)}
        disabled={Boolean(a.disabled)}
        autoComplete={a.type === 'password' ? 'one-time-code' : 'off'}
        onChange={(value) => set('value', value)}
      />
    </div>
  ),
  code: ({ value, ...a }) =>
    jsx('TextField', { ...a, value: '{value}', onChange: '{setValue}', type: a.type === 'text' ? '' : a.type }),
}
