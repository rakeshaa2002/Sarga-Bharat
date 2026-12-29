import { m } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'
import { rangeBook } from '../../data/downloads'
import { authenticityIcon as AuthenticityIcon, authenticitySteps, finderPath, nbcFacts, nbcTypes } from '../../data/nbc'
import { inViewStagger, staggerItem } from '../../lib/motion'
import { Container } from '../ui/Container'
import { Counter } from '../ui/Counter'
import { DownloadButton } from '../ui/DownloadButton'
import { Reveal } from '../ui/Reveal'
import { SectionHeading } from '../ui/SectionHeading'

/** NBC's own profile, the parts of its range without a page here, and how to check that a bearing is genuine. */
export function NbcBrand() {
  return (
    <section aria-labelledby="nbc-brand-title" className="border-b border-steel-200 bg-white py-16 lg:py-24">
      <Container>
        <Reveal>
          <SectionHeading
            id="nbc-brand-title"
            eyebrow="The brand"
            title="About NBC Bearings"
            subtitle="NBC makes bearings for the automotive, industrial, railway and aerospace industries, with research and development centres in India, Slovakia and Germany."
            aside={<DownloadButton file={rangeBook} label="Download Range Book" size="lg" />}
          />
        </Reveal>

        <m.dl {...inViewStagger} className="mt-10 grid grid-cols-2 overflow-hidden rounded-lg border border-steel-200 lg:grid-cols-4">
          {nbcFacts.map((fact, i) => (
            <m.div
              key={fact.label}
              variants={staggerItem}
              className={`flex flex-col-reverse justify-end p-5 sm:p-7 ${i % 2 ? 'border-l border-steel-200' : ''} ${i > 1 ? 'border-t border-steel-200 lg:border-t-0' : ''} ${i === 2 ? 'lg:border-l' : ''}`}
            >
              <dt>
                <span className="block text-[15px] font-bold text-navy-900">{fact.label}</span>
                <span className="mt-0.5 block text-sm leading-snug text-steel-600">{fact.text}</span>
              </dt>
              <dd className="mb-2 text-[1.9rem] leading-none font-bold tracking-[-0.02em] text-blue-700 [font-stretch:82%] sm:text-[2.6rem]">
                {fact.plain ? fact.value : <Counter value={fact.value} suffix={fact.suffix} />}
              </dd>
            </m.div>
          ))}
        </m.dl>
        <p className="mt-3 text-sm text-steel-600">Figures published by NBC in its Product Range Book, February 2023.</p>

        <div className="mt-14 grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14">
          <div>
            <Reveal>
              <h3 className="text-2xl font-bold text-navy-900">Also in the NBC range</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-steel-600">Open a group to see its part numbers.</p>
            </Reveal>
            <m.ul {...inViewStagger} className="mt-5 grid gap-x-8 border-t border-steel-200 sm:grid-cols-2">
              {nbcTypes
                .filter((t) => t.extra)
                .map((t) => (
                  <m.li key={t.id} variants={staggerItem} className="border-b border-steel-200">
                    <Link to={finderPath({ type: t.id })} className="group flex h-full items-start justify-between gap-4 py-4">
                      <span>
                        <span className="block text-base leading-snug font-bold text-navy-900 group-hover:text-blue-700">{t.name}</span>
                        <span className="mt-0.5 block text-sm leading-snug text-steel-600">{t.text}</span>
                      </span>
                      <ArrowUpRight aria-hidden="true" className="mt-0.5 size-[18px] shrink-0 text-steel-400 transition-[color,translate] duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-orange-600" />
                    </Link>
                  </m.li>
                ))}
            </m.ul>
          </div>

          <Reveal delay={0.1} className="self-start">
            <div className="rounded-xl border border-steel-200 bg-steel-50 p-6 sm:p-8">
              <AuthenticityIcon aria-hidden="true" className="size-9 text-blue-700" strokeWidth={1.6} />
              <h3 className="mt-4 text-2xl font-bold text-navy-900">Check that it is genuine</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-steel-600">Every NBC carton carries a unique code that you can check with NBC’s own app.</p>
              <ol className="mt-6 space-y-5">
                {authenticitySteps.map((step, i) => (
                  <li key={step.title} className="flex gap-4">
                    <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-navy-900 text-sm font-bold text-white">
                      {i + 1}
                    </span>
                    <span>
                      <span className="block text-[15px] font-bold text-navy-900">{step.title}</span>
                      <span className="block text-[15px] leading-snug text-steel-600">{step.text}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  )
}
