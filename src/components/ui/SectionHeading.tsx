import { m } from 'framer-motion'
import type { ReactNode } from 'react'
import { ease, revealViewport } from '../../lib/motion'

interface SectionHeadingProps {
  id: string
  title: string
  subtitle?: string
  /** short label above the title */
  eyebrow?: string
  tone?: 'light' | 'dark'
  /** Optional element aligned to the right of the heading on wide screens */
  aside?: ReactNode
  className?: string
}

/**
 * Section title in the manner of a drawing sheet: a thin rule is drawn across the width, then the title rises out
 * from behind it.
 */
export function SectionHeading({ id, title, subtitle, eyebrow, tone = 'light', aside, className = '' }: SectionHeadingProps) {
  const dark = tone === 'dark'
  return (
    // the whole block is watched, not the hidden parts: a rule of no width or a title below its mask never shows
    <m.div className={className} initial="hidden" whileInView="show" viewport={revealViewport(8)}>
      <m.span
        aria-hidden="true"
        className={`block h-px origin-left ${dark ? 'bg-white/20' : 'bg-steel-300'}`}
        variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1, transition: { duration: 1.1, ease } } }}
      />
      <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
          <h2
            id={id}
            className={`overflow-hidden pb-[0.1em] text-[2rem] leading-[1.1] font-bold tracking-[-0.015em] sm:text-[2.5rem] ${dark ? 'text-white' : 'text-navy-900'}`}
          >
            <m.span className="block" variants={{ hidden: { y: '110%' }, show: { y: '0%', transition: { duration: 0.75, ease, delay: 0.15 } } }}>
              {title}
            </m.span>
          </h2>
          {subtitle && (
            <p className={`mt-3 text-lg leading-relaxed sm:text-xl ${dark ? 'text-steel-300' : 'text-steel-600'}`}>{subtitle}</p>
          )}
        </div>
        {aside && <div className="shrink-0">{aside}</div>}
      </div>
    </m.div>
  )
}
