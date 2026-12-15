type Props = {
  src: string
  /** Leave it empty when the text next to it already says the same. */
  alt: string
  framed?: boolean
  /** For the ones that are in sight from the start. */
  eager?: boolean
  className?: string
}

/** A picture of a screen, 2040 by 1080. Its place is ready before it has loaded, so nothing jumps. */
export function Screenshot({ src, alt, framed, eager, className = '' }: Props) {
  return (
    <img
      data-part="screenshot"
      src={src}
      alt={alt}
      width={2040}
      height={1080}
      loading={eager ? 'eager' : 'lazy'}
      draggable={false}
      className={`h-auto w-full ${framed ? 'rounded-xl border border-line' : ''} ${className}`}
    />
  )
}
