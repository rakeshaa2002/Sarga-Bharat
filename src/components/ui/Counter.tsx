import { animate, useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { revealViewport } from '../../lib/motion'

const format = (v: number) => Math.round(v).toLocaleString('en-IN')

/**
 * Whole number that counts up from zero the first time it scrolls into view. The final value is what is
 * rendered (and pre-rendered), so it reads correctly without scripts and for reduced-motion visitors.
 */
export function Counter({ value, suffix = '', duration = 1.6 }: { value: number; suffix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, revealViewport(8))
  const reduce = useReducedMotion()

  useEffect(() => {
    const node = ref.current
    if (!inView || reduce || !node) return
    const controls = animate(0, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        node.textContent = format(v) + suffix
      },
    })
    return () => controls.stop()
  }, [inView, reduce, value, suffix, duration])

  return (
    <span ref={ref} className="tabular-nums">
      {format(value)}
      {suffix}
    </span>
  )
}
