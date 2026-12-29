import type { Variants } from 'framer-motion'

export const ease = [0.22, 1, 0.36, 1] as const

/** Variants for grids whose items enter one after another (parent: `stagger`, children: `staggerItem`). */
export const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } },
}

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease } },
}

/**
 * A panel over a picture that rises away like a shutter, played by the same parent as `staggerItem`. The panel
 * covers the picture rather than clipping it, so lazy loading still sees the picture and loads it in time.
 */
export const shutterItem: Variants = {
  hidden: { scaleY: 1 },
  show: { scaleY: 0, transition: { duration: 0.9, ease } },
}

/**
 * Viewport settings for scroll reveals. `bottom` is how far above the lower edge, in % of the screen, an
 * element must rise before it plays. The large top margin counts everything above the screen as seen, so
 * content that a fast scroll, the End key or a jump link skips past is never left invisible.
 */
export const revealViewport = (bottom = 10) => ({ once: true, margin: `100000px 0px ${-bottom}% 0px` }) as const

/** Props that start a `stagger` sequence when the element scrolls into view. */
export const inViewStagger = {
  variants: stagger,
  initial: 'hidden',
  whileInView: 'show',
  viewport: revealViewport(),
} as const
