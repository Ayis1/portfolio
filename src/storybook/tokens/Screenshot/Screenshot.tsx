import { useLayoutEffect, useRef, useState } from 'react'

type Props = {
  src: string
  /** Leave it empty when the text next to it already says the same. */
  alt: string
  framed?: boolean
  /** For the ones that are in sight from the start. */
  eager?: boolean
  className?: string
}

/**
 * A picture of a screen, 2040 by 1080. Its place is ready before it has loaded, so nothing jumps,
 * and it fades in when it arrives instead of popping in. One that is loaded already just shows.
 */
export function Screenshot({ src, alt, framed, eager, className = '' }: Props) {
  const picture = useRef<HTMLImageElement>(null)
  const [shown, setShown] = useState(true)
  // Decided before the first paint, so a picture from the cache never fades
  useLayoutEffect(() => {
    if (!picture.current?.complete) setShown(false)
  }, [src])

  return (
    <img
      ref={picture}
      data-part="screenshot"
      src={src}
      alt={alt}
      width={2040}
      height={1080}
      loading={eager ? 'eager' : 'lazy'}
      draggable={false}
      onLoad={() => setShown(true)}
      className={`h-auto w-full transition-opacity duration-500 ease-out ${shown ? '' : 'opacity-0'} ${framed ? 'rounded-xl border border-line' : ''} ${className}`}
    />
  )
}
