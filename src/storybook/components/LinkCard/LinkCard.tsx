import type { ElementType, PointerEvent } from 'react'
import { Link } from 'react-router'
import { Card } from '../../tokens/Card/Card'
import { opensOver } from '../../../transitions'
import { Screenshot } from '../../tokens/Screenshot/Screenshot'

type Props = {
  /** Where it leads. Without it, the card is only a card. */
  to?: string
  image: string
  title: string
  label: string
  text: string
  /** Puts the picture beside the text when there is room for it. */
  wide?: boolean
  /** Loads the picture straight away, for a card that has to be ready before it scrolls into view. */
  eager?: boolean
  /** Short lines at the bottom of a wide card. */
  points?: string[]
  /** Lets the picture grow into the page it leads to. */
  transitionName?: string
}

/** The whole card is one link. It looks at its own width, not the window's, to choose a layout. */
export function LinkCard({
  to,
  image,
  title,
  label,
  text,
  wide,
  points = [],
  transitionName,
  eager,
}: Props) {
  const tag: ElementType = to ? Link : 'article'
  // Wide cards lean less, so their far edge doesn't swing out
  const lean = wide ? 2.5 : 5
  const follow = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return
    const card = e.currentTarget
    const { left, top, width, height } = card.getBoundingClientRect()
    const x = (e.clientX - left) / width
    const y = (e.clientY - top) / height
    card.style.setProperty('--turn-x', `${(0.5 - y) * lean}deg`)
    card.style.setProperty('--turn-y', `${(x - 0.5) * lean}deg`)
    card.style.setProperty('--light-x', `${x * 100}%`)
    card.style.setProperty('--light-y', `${y * 100}%`)
  }
  const rest = (e: PointerEvent<HTMLElement>) => {
    e.currentTarget.style.removeProperty('--turn-x')
    e.currentTarget.style.removeProperty('--turn-y')
  }
  return (
    <div className="@container grid w-full [perspective:1400px]">
      <Card
        as={tag}
        data-part="link-card"
        {...(to && { to, viewTransition: true, preventScrollReset: opensOver(to) })}
        onPointerMove={follow}
        onPointerLeave={rest}
        className={`group relative grid overflow-hidden border-0 transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.2,0.9,0.3,1)] [transform:rotateX(var(--turn-x,0deg))_rotateY(var(--turn-y,0deg))_translateZ(var(--near,0px))] hover:z-10 hover:shadow-pop hover:[--near:26px] motion-reduce:[transform:none] ${wide ? '@4xl:grid-cols-[1.7fr_1fr]' : 'content-start'}`}
      >
        <div
          style={{ viewTransitionName: transitionName }}
          className={`overflow-hidden border-text/8 ${wide ? 'border-b @4xl:border-r @4xl:border-b-0' : 'border-b'}`}
        >
          <Screenshot
            eager={eager}
            src={image}
            alt=""
            className={`transition-transform duration-700 ease-out group-hover:scale-[1.035] ${wide ? '@4xl:h-full @4xl:object-cover @4xl:object-left-top' : ''}`}
          />
        </div>
        <div className="flex flex-col p-6 md:p-8">
          <p className="text-accent">{label}</p>
          <h3 className="mt-1 text-3xl tracking-tight">{title}</h3>
          <p className="mt-3 max-w-[46ch] text-lg leading-relaxed text-soft">{text}</p>
          {wide && points.length > 0 && (
            <ul className="mt-auto hidden pt-8 text-lg @4xl:block">
              {points.map((point) => (
                <li key={point} className="border-t border-line py-2">
                  {point}
                </li>
              ))}
            </ul>
          )}
        </div>
        {/* The edge lies over the picture and lets it show through, so a white screen meets no hard line */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] inset-ring inset-ring-text/12 transition-shadow duration-500 group-hover:inset-ring-text/20"
        />
        {/* Light from where the pointer is */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(40rem_circle_at_var(--light-x,50%)_var(--light-y,0%),var(--glare),transparent_60%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />
      </Card>
    </div>
  )
}
