import type { ReactNode } from 'react'
import { Icon, type IconName } from '../Icon/Icon'

const tones: Record<string, { icon: IconName; look: string; name: string }> = {
  neutral: { icon: 'info', look: 'bg-sunken', name: 'Note' },
  success: { icon: 'check', look: 'bg-accent text-on-accent', name: 'Success' },
  error: { icon: 'alert', look: 'bg-bad text-surface', name: 'Error' },
}
const sizes = {
  small: { box: 'size-9 rounded-xl text-sm', icon: 'size-5' },
  large: { box: 'size-13 rounded-2xl text-sm', icon: 'size-7' },
}

export type Tone = 'neutral' | 'success' | 'error'

type Props = {
  tone: Tone
  size?: keyof typeof sizes
  /** Shown in place of the icon, such as a file type. */
  children?: ReactNode
}

export function StatusBadge({ tone, size = 'small', children }: Props) {
  const { icon, look, name } = tones[tone]
  return (
    <span
      data-part="badge"
      className={`grid shrink-0 place-items-center font-medium transition-colors duration-300 ${look} ${sizes[size].box}`}
    >
      {children ?? (
        <>
          <Icon name={icon} strokeWidth={2.8} className={sizes[size].icon} />
          <span className="sr-only">{name}</span>
        </>
      )}
    </span>
  )
}
