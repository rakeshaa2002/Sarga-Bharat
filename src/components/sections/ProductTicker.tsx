import { Cog } from 'lucide-react'
import { productCategories } from '../../data/catalogue'
import { machining } from '../../data/machining'

const names = [...productCategories.flatMap((c) => c.range.map((r) => r.name)), ...machining.services.map((s) => s.name)]

/**
 * Slow ticker of everything in the range. It repeats names that are already on the page as links, so it is
 * hidden from assistive technology; hovering pauses it and reduced-motion settings stop it.
 */
export function ProductTicker() {
  return (
    <div aria-hidden="true" className="marquee on-dark overflow-hidden border-y border-white/10 bg-navy-900 py-4 select-none">
      <div className="marquee-track">
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex shrink-0 items-center">
            {names.map((name) => (
              <li key={name} className="flex items-center gap-5 pr-5 text-[15px] font-semibold tracking-wide whitespace-nowrap text-steel-200">
                <Cog className="size-4 text-orange-400" strokeWidth={2} />
                {name}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  )
}
