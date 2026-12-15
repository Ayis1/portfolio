import type { Args } from './types'

/** Formats props as JSX. Leaves out the ones that are off, empty or idle; "{…}" is kept as code. */
export function jsx(tag: string, props: Args, children?: string) {
  const list = Object.entries(props)
    .filter(([, v]) => v !== false && v !== '' && v !== 'idle' && v !== 'none')
    .map(([k, v]) => {
      if (v === true) return k
      if (typeof v === 'number') return `${k}={${v}}`
      return String(v).startsWith('{') ? `${k}=${v}` : `${k}="${v}"`
    })
  const oneLine = `<${[tag, ...list].join(' ')}`
  const split = oneLine.length > 44
  const open = split ? `<${tag}\n  ${list.join('\n  ')}\n` : oneLine
  if (!children) return `${open}${split ? '' : ' '}/>`
  return `${open}>\n  ${children}\n</${tag}>`
}
