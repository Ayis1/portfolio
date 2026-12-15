import { LayerMark } from '../../tokens/LayerMark/LayerMark'

type Props = {
  title: string
  /** The ones that matter most, in large type. */
  main: string[]
  more: string[]
  body: string
  /** Which layer it belongs to. See LayerMark. */
  layer: number
  active?: boolean
  /** Leave it out, and the pointer changes nothing. */
  onPoint?: () => void
}

/** A group of skills. The names come first, big enough to read from across the room. */
export function Skill({ title, main, more, body, layer, active, onPoint }: Props) {
  return (
    <article
      data-part="skill"
      onPointerEnter={onPoint}
      className={`rounded-3xl py-8 transition-colors duration-300 @lg:p-8 ${active ? '@lg:bg-sunken' : ''}`}
    >
      <div className="flex items-center gap-4">
        <LayerMark active={layer} />
        <h3 className="text-xl tracking-tight">{title}</h3>
      </div>
      <p className="mt-4 text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.1] font-semibold tracking-[-0.04em]">
        {main.join(', ')}
      </p>
      <p className="mt-3 text-lg leading-relaxed text-pretty">{more.join(', ')}</p>
      <p className="mt-3 max-w-[64ch] leading-relaxed text-pretty text-soft">{body}</p>
    </article>
  )
}
