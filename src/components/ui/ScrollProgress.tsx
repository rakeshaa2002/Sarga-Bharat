import { m, useScroll, useSpring } from 'framer-motion'

/** Thin bar along the bottom edge of the header showing how far down the page the visitor has read. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 30, mass: 0.3 })
  return (
    <m.span
      aria-hidden="true"
      style={{ scaleX }}
      className="pointer-events-none absolute inset-x-0 -bottom-px block h-[3px] origin-left bg-gradient-to-r from-orange-500 via-orange-400 to-cyan-400"
    />
  )
}
