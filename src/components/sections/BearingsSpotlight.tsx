import { m } from 'framer-motion'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'
import { NBC_BEARINGS_ID, productCategories } from '../../data/catalogue'
import { inViewStagger, staggerItem } from '../../lib/motion'
import { categoryPath, routes } from '../../lib/routes'
import { BearingSpinner } from '../ui/BearingSpinner'
import { ButtonLink } from '../ui/Button'
import { Container } from '../ui/Container'
import { Reveal } from '../ui/Reveal'

const nbc = productCategories.find((c) => c.id === NBC_BEARINGS_ID)!

// three figures from the brochure's technical highlights
const figures = [
  { value: 'Ø 5 – 500 mm+', label: 'Bore size range' },
  { value: '30,000 RPM', label: 'Speed capability, type and size dependent' },
  { value: 'P0 · P6 · P5', label: 'Accuracy classes, and higher' },
]

/** Home page feature on the NBC bearings range. */
export function BearingsSpotlight() {
  return (
    <section aria-labelledby="nbc-title" className="on-dark relative overflow-hidden bg-navy-950 py-20 text-white lg:py-28">
      <div aria-hidden="true" className="blueprint-grid pointer-events-none absolute inset-0 opacity-70" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 -left-40 size-[560px] rounded-full bg-[radial-gradient(closest-side,rgb(45_184_234/0.14),transparent)]"
      />
      <Container className="relative grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div>
          <Reveal>
            <p className="eyebrow">{nbc.brandNote}</p>
            <h2 id="nbc-title" className="mt-4 text-[2.1rem] leading-[1.08] font-bold tracking-[-0.015em] sm:text-[2.75rem]">
              {nbc.name}
            </h2>
            <p className="mt-2 text-lg font-semibold text-orange-400 italic">{nbc.tagline}</p>
            <p className="mt-5 max-w-md text-base leading-relaxed text-steel-300 sm:text-lg">{nbc.intro}</p>
          </Reveal>

          <Reveal delay={0.1} className="mt-8 flex items-center gap-6">
            <BearingSpinner variant="blueprint" balls={12} className="size-28 shrink-0 sm:size-36" />
            <dl className="space-y-3">
              {figures.map((f) => (
                <div key={f.label}>
                  <dd className="text-lg leading-tight font-bold text-white sm:text-xl">{f.value}</dd>
                  <dt className="text-[13px] text-steel-400">{f.label}</dt>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal delay={0.2} className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink to={categoryPath(nbc.id)} size="lg">
              Explore NBC Bearings
            </ButtonLink>
            <ButtonLink to={routes.nbcNumbers} size="lg" variant="outline-light">
              Find a Part Number
            </ButtonLink>
          </Reveal>
        </div>

        <m.ul {...inViewStagger} className="grid content-start gap-4 sm:grid-cols-2">
          {nbc.range.map((item, i) => (
            <m.li key={item.name} variants={staggerItem}>
              <Link
                to={item.href ?? categoryPath(nbc.id)}
                className="group flex h-full flex-col rounded-lg border border-white/10 bg-white/[0.04] p-5 transition-[border-color,background-color,translate] duration-300 hover:-translate-y-1 hover:border-cyan-400/60 hover:bg-white/[0.08] sm:p-6"
              >
                <span className="flex items-center justify-between">
                  <span className="text-sm font-bold text-cyan-400 tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                  <ArrowUpRight aria-hidden="true" className="size-5 text-steel-400 transition-[color,translate] duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-orange-400" />
                </span>
                <span className="mt-4 block text-lg leading-snug font-bold text-white">{item.name}</span>
                <span className="mt-1.5 block text-sm leading-relaxed text-steel-300">{item.text}</span>
              </Link>
            </m.li>
          ))}
          <m.li variants={staggerItem} className="sm:col-span-2">
            <Link
              to={categoryPath(nbc.id)}
              className="group flex items-center justify-between gap-4 rounded-lg border border-dashed border-white/20 px-5 py-4 text-sm font-semibold text-steel-200 transition-colors hover:border-cyan-400 hover:text-white sm:px-6"
            >
              All bearing types, technical highlights and applications
              <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-cyan-400 transition-transform duration-300 group-hover:translate-x-1.5" />
            </Link>
          </m.li>
        </m.ul>
      </Container>
    </section>
  )
}
