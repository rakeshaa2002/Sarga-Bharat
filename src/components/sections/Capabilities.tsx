import { m } from 'framer-motion'
import { ArrowRight, Check, Factory } from 'lucide-react'
import { Link } from 'react-router'
import { capabilities } from '../../data/company'
import { industryGroups } from '../../data/industries'
import { inViewStagger, staggerItem } from '../../lib/motion'
import { routes } from '../../lib/routes'
import { Container } from '../ui/Container'
import { Reveal } from '../ui/Reveal'
import { SectionHeading } from '../ui/SectionHeading'

/** "Our Capabilities" from the brochure: three capability columns and the industries served. */
export function Capabilities() {
  return (
    <section id="capabilities" aria-labelledby="capabilities-title" className="border-b border-steel-200 bg-steel-50 py-20 lg:py-28">
      <Container>
        <Reveal>
          <SectionHeading
            id="capabilities-title"
            eyebrow="Our capabilities"
            title="More Than a Distributor"
            subtitle="Products from established brands, the technical support to apply them, and value-added work that saves you time on the shop floor."
          />
        </Reveal>

        <m.ul {...inViewStagger} className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {capabilities.map(({ icon: Icon, title, points }, i) => (
            <m.li
              key={title}
              variants={staggerItem}
              className="group relative overflow-hidden rounded-lg border border-steel-200 bg-white p-6 transition-[border-color,box-shadow,translate] duration-300 hover:-translate-y-1 hover:border-blue-600/50 hover:shadow-raised sm:p-7"
            >
              <span aria-hidden="true" className="absolute top-4 right-5 text-5xl leading-none font-bold text-steel-100 tabular-nums transition-colors duration-300 group-hover:text-blue-50">
                {i + 1}
              </span>
              <span className="relative grid size-12 place-items-center rounded-md bg-navy-900 text-white transition-colors duration-300 group-hover:bg-orange-600">
                <Icon aria-hidden="true" className="size-6" strokeWidth={1.6} />
              </span>
              <h3 className="relative mt-5 text-lg font-bold text-navy-900">{title}</h3>
              <ul className="relative mt-4 space-y-2.5 text-[15px] leading-snug text-steel-600">
                {points.map((point) => (
                  <li key={point} className="flex gap-2.5">
                    <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-blue-700" strokeWidth={2.5} />
                    {point}
                  </li>
                ))}
              </ul>
            </m.li>
          ))}

          <m.li variants={staggerItem} className="on-dark relative overflow-hidden rounded-lg bg-navy-900 p-6 text-white sm:p-7">
            <div aria-hidden="true" className="blueprint-grid pointer-events-none absolute inset-0 opacity-60" />
            <span className="relative grid size-12 place-items-center rounded-md bg-white/10 text-cyan-400 ring-1 ring-white/15">
              <Factory aria-hidden="true" className="size-6" strokeWidth={1.6} />
            </span>
            <h3 className="relative mt-5 text-lg font-bold">Industries We Serve</h3>
            <ul className="relative mt-4 space-y-2.5 text-[15px] leading-snug text-steel-200">
              {industryGroups.map((group) => (
                <li key={group} className="flex gap-2.5">
                  <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-cyan-400" strokeWidth={2.5} />
                  {group}
                </li>
              ))}
            </ul>
            <Link to={routes.industries} className="group/link relative mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-400 hover:text-white">
              All twelve industries
              <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-300 group-hover/link:translate-x-1" />
            </Link>
          </m.li>
        </m.ul>
      </Container>
    </section>
  )
}
