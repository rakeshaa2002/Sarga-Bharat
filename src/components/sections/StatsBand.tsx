import { m } from 'framer-motion'
import type { ReactNode } from 'react'
import { productCategories } from '../../data/catalogue'
import { company } from '../../data/company'
import { industries } from '../../data/industries'
import { inViewStagger, staggerItem } from '../../lib/motion'
import { Container } from '../ui/Container'
import { Counter } from '../ui/Counter'

// Figures from the brochure: the six product lines, the twelve industries, and the Value Tools range.
const stats: { value: ReactNode; label: string; text: string }[] = [
  { value: <Counter value={productCategories.length} />, label: 'Product lines', text: 'From NBC bearings to cutting tools' },
  { value: <Counter value={industries.length} />, label: 'Industries served', text: 'Automotive to power and energy' },
  { value: <Counter value={25000} suffix="+" duration={2} />, label: 'Cutting tool variants', text: 'Products and variants from Value Tools' },
  { value: 'Pan-India', label: 'Sales & service support', text: `From our office in ${company.location}` },
]

/** Key figures directly under the hero. */
export function StatsBand() {
  return (
    <section aria-label="Sarga Bharath Industries at a glance" className="relative border-b border-steel-200 bg-white">
      <Container>
        <m.dl {...inViewStagger} className="grid grid-cols-2 lg:grid-cols-4">
          {stats.map(({ value, label, text }, i) => (
            <m.div
              key={label}
              variants={staggerItem}
              className={`group relative flex flex-col-reverse justify-end px-2 py-8 sm:px-6 lg:py-10 ${i % 2 === 1 ? 'border-l border-steel-200' : ''} ${
                i > 1 ? 'border-t border-steel-200 lg:border-t-0' : ''
              } ${i === 2 ? 'lg:border-l' : ''}`}
            >
              <dt>
                <span className="block text-[15px] font-bold text-navy-900">{label}</span>
                <span className="mt-0.5 block text-[13px] leading-snug text-steel-600">{text}</span>
              </dt>
              <dd className="mb-2 text-[2.1rem] leading-none font-bold tracking-[-0.02em] text-blue-700 [font-stretch:82%] sm:text-[2.75rem]">
                {value}
              </dd>
              <span aria-hidden="true" className="absolute inset-x-2 bottom-0 h-[3px] origin-left scale-x-0 bg-orange-500 transition-transform duration-500 group-hover:scale-x-100 sm:inset-x-6" />
            </m.div>
          ))}
        </m.dl>
      </Container>
    </section>
  )
}
