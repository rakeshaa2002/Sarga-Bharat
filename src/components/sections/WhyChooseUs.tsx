import { m } from 'framer-motion'
import { company, credentials, strengths } from '../../data/company'
import { inViewStagger, staggerItem } from '../../lib/motion'
import { routes } from '../../lib/routes'
import { ButtonLink } from '../ui/Button'
import { Container } from '../ui/Container'
import { Reveal } from '../ui/Reveal'

/** "Our Strengths" and the four credentials from the company brochure. */
export function WhyChooseUs({ aboutLink = true }: { aboutLink?: boolean }) {
  return (
    <section id="why-choose-us" aria-labelledby="why-title" className="on-dark relative overflow-hidden bg-navy-900 py-20 text-white lg:py-28">
      <div aria-hidden="true" className="blueprint-grid pointer-events-none absolute inset-0 opacity-60" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-48 -right-32 size-[560px] rounded-full bg-[radial-gradient(closest-side,rgb(245_138_60/0.12),transparent)]"
      />
      <Container className="relative">
        <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <Reveal className="lg:sticky lg:top-28">
            <p className="eyebrow">Our strengths</p>
            <h2 id="why-title" className="mt-4 text-[2rem] leading-[1.1] font-bold tracking-[-0.015em] sm:text-[2.6rem]">
              {company.promise}
            </h2>
            <p className="mt-5 max-w-md text-base leading-relaxed text-steel-300 sm:text-lg">{company.profile[1]}</p>
            <p className="mt-6 text-lg font-semibold text-orange-400 italic">{company.philosophy}</p>
            {aboutLink && (
              <div className="mt-8">
                <ButtonLink to={routes.about} variant="outline-light" size="lg">
                  About the Company
                </ButtonLink>
              </div>
            )}
          </Reveal>

          <m.ul {...inViewStagger} className="grid gap-4 sm:grid-cols-2">
            {strengths.map(({ icon: Icon, title, text }) => (
              <m.li
                key={title}
                variants={staggerItem}
                className="group rounded-lg border border-white/10 bg-white/[0.04] p-6 transition-[border-color,background-color,translate] duration-300 hover:-translate-y-1 hover:border-cyan-400/60 hover:bg-white/[0.08] sm:p-7"
              >
                <span className="grid size-12 place-items-center rounded-md bg-white/10 text-cyan-400 ring-1 ring-white/15 transition-colors duration-300 group-hover:bg-orange-600 group-hover:text-white group-hover:ring-orange-600">
                  <Icon aria-hidden="true" className="size-6" strokeWidth={1.6} />
                </span>
                <h3 className="mt-5 text-lg font-bold text-white">{title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-steel-300">{text}</p>
              </m.li>
            ))}
          </m.ul>
        </div>

        <m.ul
          {...inViewStagger}
          className="mt-14 grid gap-px overflow-hidden rounded-lg border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4"
        >
          {credentials.map(({ icon: Icon, title, text }) => (
            <m.li key={title} variants={staggerItem} className="flex items-center gap-4 bg-navy-900 p-5 sm:p-6">
              <Icon aria-hidden="true" className="size-8 shrink-0 text-orange-400" strokeWidth={1.5} />
              <span>
                <span className="block text-[15px] leading-snug font-bold text-white">{title}</span>
                <span className="block text-[13px] leading-snug text-steel-300">{text}</span>
              </span>
            </m.li>
          ))}
        </m.ul>
      </Container>
    </section>
  )
}
