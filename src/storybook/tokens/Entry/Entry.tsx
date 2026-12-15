const sizes = {
  medium: {
    when: 'text-soft',
    where: 'text-2xl leading-snug tracking-tight',
    body: 'mt-3 text-lg leading-relaxed text-soft',
  },
  large: {
    when: 'text-accent',
    where: 'text-[clamp(2.25rem,4.5vw,3.75rem)] leading-tight tracking-[-0.04em]',
    body: 'mt-5 text-lead',
  },
}

export type EntrySize = keyof typeof sizes

type Props = {
  when: string
  where: string
  what: string
  body: string
  size?: EntrySize
  as?: 'h4' | 'p'
}

/** One stop on the way: when, where, what, and what came out of it. */
export function Entry({ when, where, what, body, size = 'medium', as: Tag = 'h4' }: Props) {
  const look = sizes[size]
  return (
    <div data-part="entry">
      <p className={look.when}>{when}</p>
      <Tag className={`mt-1 font-semibold text-balance ${look.where}`}>{where}</Tag>
      <p className="text-lg">{what}</p>
      <p className={`max-w-[58ch] text-pretty ${look.body}`}>{body}</p>
    </div>
  )
}
