import { motion } from 'motion/react'

/** The dark shape behind the chosen item. It glides to the next one, behind all the labels. */
export function Marker({ id, radius }: { id: string; radius: number }) {
  return (
    <motion.span
      layoutId={id}
      transition={{ type: 'spring', stiffness: 520, damping: 42 }}
      style={{ borderRadius: radius }}
      className="absolute -inset-px -z-10 bg-text"
    />
  )
}
