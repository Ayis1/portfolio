import { useRef, useState } from 'react'
import { Button } from '../../tokens/Button/Button'
import type { Tone } from '../../tokens/StatusBadge/StatusBadge'
import type { Args, Story } from '../../types'
import { Toasts, type Toast } from './Toasts'

function ToastsDemo({ args }: { args: Args }) {
  const [ids, setIds] = useState([1])
  const next = useRef(2)
  const toasts = ids.map(
    (id): Toast => ({
      id,
      message: String(args.message || 'Message'),
      tone: args.tone as Tone,
      action: args.undo ? 'Undo' : undefined,
      // Nobody asked for the first one, so it stays until it is closed
      duration: id === 1 ? 0 : Number(args.duration),
    }),
  )
  const remove = (id: number) => setIds((all) => all.filter((i) => i !== id))
  return (
    <div className="flex min-h-88 w-full flex-col items-center justify-between gap-6">
      <Toasts toasts={toasts} onDismiss={remove} onAction={remove} />
      <Button
        variant="secondary"
        icon="plus"
        onClick={() => setIds((all) => [...all, next.current++].slice(-4))}
      >
        Show a toast
      </Button>
    </div>
  )
}

const base = { tone: 'neutral', duration: 6, undo: false }

export const toasts: Story = {
  id: 'toasts',
  name: 'Toasts',
  about: 'Show a few. They close by themselves, but wait while you point at them. Swipe right to dismiss. On this site they say when something is copied, or the accent changes.',
  uses: ['badge', 'button', 'icon-button'],
  controls: [
    { name: 'message', label: 'Message', type: 'text', maxLength: 70 },
    { name: 'tone', label: 'Tone', type: 'choice', options: ['neutral', 'success', 'error'] },
    {
      name: 'duration',
      label: 'Closes after (0 is never)',
      type: 'range',
      min: 0,
      max: 15,
      unit: ' s',
    },
    { name: 'undo', label: 'Undo button', type: 'toggle' },
  ],
  states: {
    Success: { ...base, message: 'Your changes are saved.', tone: 'success' },
    Error: {
      ...base,
      message: "We couldn't save. Check your connection.",
      tone: 'error',
      duration: 0,
    },
    'With undo': { ...base, message: 'Page moved to the bin.', undo: true, duration: 10 },
  },
  render: (a) => <ToastsDemo args={a} />,
  code: ({ message, tone, undo, duration }) =>
    [
      'showToast({',
      `  message: ${JSON.stringify(message)},`,
      `  tone: "${tone}",`,
      undo && '  action: "Undo",',
      undo && '  onAction: undo,',
      duration !== 0 && `  duration: ${duration},`,
      '})',
    ]
      .filter(Boolean)
      .join('\n'),
}
