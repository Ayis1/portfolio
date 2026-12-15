import type { ReactNode } from 'react'

const sizes = {
  display: { tag: 'h1', title: 'text-display', intro: 'mt-6' },
  title: { tag: 'h2', title: 'text-title', intro: 'mt-5' },
  small: { tag: 'h3', title: 'text-2xl tracking-tight md:text-3xl', intro: 'mt-3' },
} as const

export type HeadingSize = keyof typeof sizes

type Props = {
  children: ReactNode
  size?: HeadingSize
  /** A short text that belongs to the heading. */
  intro?: ReactNode
  /** The level in the page, when it is not the usual one for the size. */
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'p'
  /** Goes on the heading itself, so a section can be named by it. */
  id?: string
  className?: string
}

/** Every page and section on the site opens with one of these. */
export function Heading({ children, size = 'title', intro, as, id, className = '' }: Props) {
  const look = sizes[size]
  const Tag = as ?? look.tag
  return (
    <div data-part="heading" className={`w-fit max-w-full ${className}`}>
      <Tag id={id} className={`font-semibold text-balance ${look.title}`}>
        {children}
      </Tag>
      {intro && (
        <p className={`max-w-[50ch] text-lead text-pretty text-soft ${look.intro}`}>{intro}</p>
      )}
    </div>
  )
}
