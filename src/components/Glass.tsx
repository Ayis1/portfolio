import { useEffect, useId, useRef, useState } from 'react'

/** How far the glass bends what is behind it, in pixels. */
const BEND = 34
/** How wide the bent edge is. The middle stays flat, so text passing under it keeps its shape. */
const RIM = 9

// Only Chromium can run an SVG filter on what is behind an element. The others get the plain blur.
const canBend =
  'userAgentData' in navigator &&
  (navigator.userAgentData as { brands?: { brand: string }[] }).brands?.some(
    ({ brand }) => brand === 'Chromium',
  )

/**
 * A sheet of liquid glass that fills its parent, which should be rounded, positioned and isolated.
 * The picture fed to the filter says where to bend: red is sideways, green is up and down.
 */
export function Glass({ className = '' }: { className?: string }) {
  const id = `glass-${useId().replace(/\W/g, '')}`
  const sheet = useRef<HTMLSpanElement>(null)
  const [{ width, height }, setSize] = useState({ width: 0, height: 0 })

  useEffect(() => {
    if (!canBend || !sheet.current) return
    let timer = 0
    const observer = new ResizeObserver(([entry]) => {
      const { inlineSize, blockSize } = entry.borderBoxSize[0]
      // A new map for every frame of a resize is slow. Plain blur does until it settles.
      setSize((now) => (now.width ? { width: 0, height: 0 } : now))
      clearTimeout(timer)
      timer = window.setTimeout(
        () => setSize({ width: Math.round(inlineSize), height: Math.round(blockSize) }),
        120,
      )
    })
    observer.observe(sheet.current)
    return () => {
      observer.disconnect()
      clearTimeout(timer)
    }
  }, [])

  const map = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <defs>
      <linearGradient id="x"><stop stop-color="#f00"/><stop offset="1" stop-color="#000"/></linearGradient>
      <linearGradient id="y" x2="0" y2="1"><stop stop-color="#0f0"/><stop offset="1" stop-color="#000"/></linearGradient>
      <filter id="soft"><feGaussianBlur stdDeviation="${RIM / 2}"/></filter>
    </defs>
    <rect width="100%" height="100%" fill="url(#x)"/>
    <rect width="100%" height="100%" fill="url(#y)" style="mix-blend-mode:screen"/>
    <rect x="${RIM}" y="${RIM}" width="${width - 2 * RIM}" height="${height - 2 * RIM}" rx="${height / 2 - RIM}" fill="#808000" filter="url(#soft)"/>
  </svg>`

  return (
    <span
      ref={sheet}
      aria-hidden
      style={
        width
          ? // The same blur as everywhere else, so it looks alike in every browser. Only the rim bends.
            { backdropFilter: `blur(14px) url(#${id}) var(--glass-tone)` }
          : undefined
      }
      className={`glass absolute inset-0 -z-10 rounded-[inherit] ${className}`}
    >
      {width > 0 && (
        <svg className="absolute size-0">
          <filter
            id={id}
            x="0"
            y="0"
            width={width}
            height={height}
            filterUnits="userSpaceOnUse"
            primitiveUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feImage
              href={`data:image/svg+xml,${encodeURIComponent(map)}`}
              x="0"
              y="0"
              width={width}
              height={height}
              result="map"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="map"
              scale={BEND}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </svg>
      )}
    </span>
  )
}
