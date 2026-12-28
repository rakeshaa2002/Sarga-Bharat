import { m } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { PageHeader } from '../components/layout/PageHeader'
import { CtaBand } from '../components/sections/CtaBand'
import { IndustriesGrid } from '../components/sections/IndustriesGrid'
import { SectorsPreview } from '../components/sections/SectorsPreview'
import { Container } from '../components/ui/Container'
import { Reveal } from '../components/ui/Reveal'
import { SectionHeading } from '../components/ui/SectionHeading'
import { productCategories } from '../data/catalogue'
import { industries, industriesIntro, industriesTagline, industryTakeaways } from '../data/industries'
import { machining } from '../data/machining'
import { ease, inViewStagger, staggerItem } from '../lib/motion'
import { categoryPath, industryPath, routes } from '../lib/routes'

/** "Industries We Serve" from the brochure, with what the company supplies to them. */
export function IndustriesPage() {
  return (
    <>
      <PageHeader eyebrow={industriesTagline} title="Industries We Serve" subtitle={industriesIntro} crumbs={[{ label: 'Industries' }]}>
        <m.ul
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease }}
          aria-label="Jump to an industry"
          className="mt-8 flex max-w-3xl flex-wrap gap-2"
        >
          {industries.map(({ id, name, icon: Icon }) => (
            <li key={id}>
              <Link
                to={industryPath(id)}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-1.5 text-sm font-medium text-steel-200 transition-colors hover:border-cyan-400 hover:bg-white/10 hover:text-white"
              >
                <Icon aria-hidden="true" className="size-4 text-cyan-400" strokeWidth={1.75} />
                {name}
              </Link>
            </li>
          ))}
        </m.ul>
      </PageHeader>

      <IndustriesGrid />

      {/* key takeaways */}
      <section aria-labelledby="takeaways-title" className="border-b border-steel-200 bg-white py-16 lg:py-24">
        <Container>
          <Reveal>
            <SectionHeading id="takeaways-title" eyebrow="Key takeaways" title="What Every Industry Gets" />
          </Reveal>
          <m.ul {...inViewStagger} className="mt-10 grid gap-px overflow-hidden rounded-lg border border-steel-200 bg-steel-200 sm:grid-cols-2 lg:grid-cols-4">
            {industryTakeaways.map(({ icon: Icon, title, text }) => (
              <m.li key={title} variants={staggerItem} className="group bg-white p-6 transition-colors duration-300 hover:bg-steel-50 sm:p-7">
                <span className="grid size-12 place-items-center rounded-md bg-blue-50 text-blue-700 transition-colors duration-300 group-hover:bg-orange-600 group-hover:text-white">
                  <Icon aria-hidden="true" className="size-6" strokeWidth={1.6} />
                </span>
                <h3 className="mt-5 text-lg leading-snug font-bold text-navy-900">{title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-steel-600">{text}</p>
              </m.li>
            ))}
          </m.ul>
        </Container>
      </section>

      {/* what is supplied */}
      <section aria-labelledby="supply-title" className="on-dark relative overflow-hidden bg-navy-950 py-16 text-white lg:py-24">
        <div aria-hidden="true" className="blueprint-grid pointer-events-none absolute inset-0 opacity-70" />
        <Container className="relative">
          <Reveal>
            <SectionHeading
              id="supply-title"
              eyebrow="What we supply"
              title="One Partner Across the Machine"
              subtitle="Rotating, linear and power transmission components, the tools that cut them, and machining for the parts that are made to drawing."
              tone="dark"
            />
          </Reveal>
          <m.ul {...inViewStagger} className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ...productCategories.map((c) => ({ name: c.name, text: c.summary, to: categoryPath(c.id) })),
              { name: machining.name, text: machining.summary, to: routes.machining },
            ].map((item, i) => (
              <m.li key={item.name} variants={staggerItem} className={i === 6 ? 'sm:col-span-2' : ''}>
                <Link
                  to={item.to}
                  className="group flex h-full flex-col rounded-lg border border-white/10 bg-white/[0.04] p-5 transition-[border-color,background-color,translate] duration-300 hover:-translate-y-1 hover:border-cyan-400/60 hover:bg-white/[0.08] sm:p-6"
                >
                  <span className="text-sm font-bold text-cyan-400 tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                  <span className="mt-3 block text-lg leading-snug font-bold text-white">{item.name}</span>
                  <span className="mt-1.5 block flex-1 text-sm leading-relaxed text-steel-300">{item.text}</span>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-400">
                    View
                    <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-300 group-hover:translate-x-1.5" />
                  </span>
                </Link>
              </m.li>
            ))}
          </m.ul>
        </Container>
      </section>

      <SectorsPreview />

      <CtaBand title="Tell Us About Your Application" text="Describe the machine, the duty and what you need, and our technical team will suggest the right components." />
    </>
  )
}
