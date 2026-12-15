import type { ComponentPropsWithRef, ElementType } from 'react'

const tones = {
  outlined: 'border border-line bg-surface',
  sunken: 'bg-sunken',
  raised: 'border border-line bg-surface shadow-pop',
}

export type CardTone = keyof typeof tones

type OwnProps<T extends ElementType> = {
  /** What it is in the page, such as a form, an article or a link. */
  as?: T
  tone?: CardTone
  padded?: boolean
  className?: string
}
type Props<T extends ElementType> = OwnProps<T> &
  Omit<ComponentPropsWithRef<T>, keyof OwnProps<T>>

/** The surface that larger parts sit on. */
export function Card<T extends ElementType = 'div'>({
  as,
  tone = 'outlined',
  padded,
  className = '',
  ...rest
}: Props<T>) {
  const Tag: ElementType = as ?? 'div'
  return (
    <Tag
      data-part="card"
      className={`rounded-3xl ${tones[tone]} ${padded ? 'p-6 md:p-8' : ''} ${className}`}
      {...rest}
    />
  )
}
