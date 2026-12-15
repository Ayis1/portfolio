import type { ReactNode } from 'react'

type Props = {
  title: string
  children: ReactNode
  /** A coloured line above it, or its number in a sequence. */
  mark?: 'line' | number
  as?: 'h3' | 'h4' | 'h6' | 'p'
  /** Puts the number beside the words instead of above them: always, or only where the page is narrow. */
  beside?: boolean | 'narrow'
}

const besides = {
  always: { point: 'grid grid-cols-[2.25rem_1fr] gap-x-4', number: 'row-span-2 mb-0', title: 'pt-1' },
  narrow: {
    point: 'max-md:grid max-md:grid-cols-[2.25rem_1fr] max-md:gap-x-4',
    number: 'max-md:row-span-2 max-md:mb-0',
    title: 'max-md:pt-1',
  },
  never: { point: '', number: '', title: '' },
}

/** A short title with a few words about it. Made to stand next to others like it. */
export function Point({ title, children, mark, as: Tag = 'h3', beside }: Props) {
  const numbered = typeof mark === 'number'
  const side = besides[numbered && beside ? (beside === true ? 'always' : 'narrow') : 'never']
  return (
    <div data-part="point" className={mark === 'line' ? 'border-t-2 border-accent pt-4' : side.point}>
      {numbered && (
        <span
          aria-hidden
          className={`mb-3 grid size-9 place-items-center rounded-full bg-accent font-semibold text-on-accent ${side.number}`}
        >
          {mark}
        </span>
      )}
      <Tag className={`text-xl font-semibold tracking-tight text-balance ${side.title}`}>{title}</Tag>
      <p className="mt-2 max-w-[56ch] text-lg leading-relaxed text-pretty text-soft">{children}</p>
    </div>
  )
}
