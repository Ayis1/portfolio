const paths = {
  check: 'm5 12.5 4.5 4.5L19 7.5',
  close: 'm7 7 10 10M17 7 7 17',
  plus: 'M12 5v14M5 12h14',
  trash: 'M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 12.500h9l1-12.500M10.2 11v5M13.800 11v5',
  download: 'M12 4v11m0 0-4.500-4.500M12 15l4.500-4.500M5 20h14',
  upload: 'M12 16V4m0 0L7.500 8.500M12 4l4.500 4.500M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3',
  search: 'M17.500 11a6.500 6.500 0 1 1-13 0 6.500 6.500 0 0 1 13 0zM16 16l4.500 4.500',
  previous: 'm14.500 6-6 6 6 6',
  next: 'm9.500 6 6 6-6 6',
  up: 'M12 19V5.5m0 0L6 11.5M12 5.5l6 6',
  play: 'M8 5.5v13L18.5 12z',
  pause: 'M8.5 6v12M15.5 6v12',
  down: 'm6 9.500 6 6 6-6',
  eye: 'M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM14.700 12a2.700 2.700 0 1 1-5.400 0 2.700 2.700 0 0 1 5.400 0z',
  eyeOff: 'M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM4.500 20l15-16',
  mail: 'M5 5.500h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2zM3.500 7.500 12 13l8.500-5.500',
  grip: 'M9 6v.01M15 6v.01M9 12v.01M15 12v.01M9 18v.01M15 18v.01',
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM12 3v1.500M12 19.500V21M3 12h1.500M19.500 12H21M5.600 5.600l1.100 1.100M17.300 17.300l1.100 1.100M18.400 5.600l-1.100 1.100M6.700 17.300l-1.100 1.100',
  moon: 'M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z',
  text: 'M4.500 7.500V5h15v2.500M12 5v14M9 19h6',
  globe: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM3.500 9.500h17M3.500 14.500h17M12 3c5 5.500 5 12.500 0 18-5-5.500-5-12.500 0-18z',
  exit: 'M14 4.500H6.500a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2H14M10 12h10.500m0 0L17 8.500M20.500 12 17 15.500',
  code: 'm8.5 7-5 5 5 5m7-10 5 5-5 5',
  person: 'M15.800 8a3.800 3.800 0 1 1-7.600 0 3.800 3.800 0 0 1 7.600 0zM4.800 20c.6-3.700 3.500-5.700 7.200-5.700s6.600 2 7.200 5.700',
  info: 'M12 11v6m0-10v.01',
  alert: 'M12 6.500v7m0 4v.01',
  spinner: 'M12 3a9 9 0 1 1-9 9',
  github: 'M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-1.96c-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.68.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z',
  lock: 'M6.5 10.5h11a1.5 1.5 0 0 1 1.5 1.5v6.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 18.5V12a1.5 1.5 0 0 1 1.5-1.5ZM8 10.5V8a4 4 0 0 1 8 0v2.5',
} as const

export type IconName = keyof typeof paths
export const iconNames = Object.keys(paths) as IconName[]

/** Small movements that act out what the icon does. They play when a parent marked group/act is hovered. */
const motions: Partial<Record<IconName, string>> = {
  close: 'group-hover/act:rotate-90',
  plus: 'group-hover/act:rotate-90',
  trash: 'group-hover/act:-rotate-12',
  download: 'group-hover/act:translate-y-0.5',
  upload: 'group-hover/act:-translate-y-0.5',
  search: 'group-hover/act:-rotate-12',
  previous: 'group-hover/act:-translate-x-0.5',
  next: 'group-hover/act:translate-x-0.5',
  eye: 'group-hover/act:animate-[blink_0.45s_ease-in-out]',
  eyeOff: 'group-hover/act:animate-[blink_0.45s_ease-in-out]',
  sun: 'group-hover/act:rotate-45',
  moon: 'group-hover/act:-rotate-15',
  text: 'group-hover/act:-translate-y-0.5',
  globe: 'group-hover/act:rotate-20',
  up: 'group-hover/act:-translate-y-0.5',
  play: 'group-hover/act:translate-x-0.5',
  pause: 'group-hover/act:scale-y-75',
  code: 'group-hover/act:scale-x-120',
  person: 'group-hover/act:-translate-y-0.5',
  exit: 'group-hover/act:translate-x-0.5',
  mail: 'group-hover/act:-rotate-6',
  lock: 'group-hover/act:-translate-y-0.5',
  github: 'group-hover/act:-rotate-8 group-hover/act:scale-110',
}

/** Logos are solid shapes, not lines. */
const solid: Partial<Record<IconName, true>> = { github: true }

type Props = { name: IconName; className?: string; strokeWidth?: number }

export function Icon({ name, className = 'size-5', strokeWidth = 2.2 }: Props) {
  const motion = motions[name]
  return (
    <svg
      data-part="icon"
      aria-hidden
      viewBox="0 0 24 24"
      className={`shrink-0 ${motion ? `transition-[translate,rotate,scale,color] duration-300 ease-bounce ${motion}` : ''} ${className}`}
      fill={solid[name] ? 'currentColor' : 'none'}
      stroke={solid[name] ? 'none' : 'currentColor'}
      // The grip is made of dots, which need more weight than lines
      strokeWidth={name === 'grip' ? 3.6 : strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  )
}
