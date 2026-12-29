import { m } from 'framer-motion'
import { company, credentials, strengths } from '../../data/company'
import { ease, inViewStagger, staggerItem } from '../../lib/motion'
import { routes } from '../../lib/routes'
import { ButtonLink } from '../ui/Button'
import { Container } from '../ui/Container'
import { Reveal } from '../ui/Reveal'

/** "Our Strengths" and the four credentials from the company brochure. */
export function WhyChooseUs({ aboutLink = true }: { aboutLink?: boolean }) {
  return (
    <section id="why-choose-us" aria-labelledby="why-title" className="on-dark relative overflow-hidden bg-navy-900 py-20 text-white lg:py-28">
      <div aria-hidden="true" className="blueprint-grid pointer-events-none absolute inset-0 opacity-60" />
      <Container className="relative">
        <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <Reveal className="lg:sticky lg:top-28">
            <p className="eyebrow">Our strengths</p>
            <h2 id="why-title" className="mt-4 text-[2rem] leading-[1.1] font-bold tracking-[-0.015em] sm:text-[2.6rem]">
              {company.promise}
            </h2>
            <p className="mt-5 max-w-md text-base leading-relaxed text-steel-300 sm:text-lg">{company.profile[1]}</p>
            <p className="mt-6 border-l-2 border-orange-500 pl-4 text-lg font-semibold text-white">{company.philosophy}</p>
            {aboutLink && (
              <div className="mt-8">
                <ButtonLink to={routes.about} variant="outline-light" size="lg">
                  About the Company
                </ButtonLink>
              </div>
            )}
          </Reveal>

          {/* numbered like the notes on a drawing, each opening with a rule that draws across */}
          <m.ol {...inViewStagger}>
            {strengths.map(({ title, text }, i) => (
              <m.li key={title} variants={staggerItem} className="group relative grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-4 py-7 sm:grid-cols-[5rem_minmax(0,1fr)]">
                <m.span
                  aria-hidden="true"
                  variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1, transition: { duration: 0.9, ease } } }}
                  className="absolute inset-x-0 top-0 h-px origin-left bg-white/20"
                />
                <span aria-hidden="true" className="absolute top-0 left-0 h-px w-0 bg-orange-500 transition-[width] duration-500 group-hover:w-full" />
                <span className="text-[2.2rem] leading-none font-bold text-orange-400 tabular-nums [font-stretch:80%] sm:text-[2.8rem]">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span>
                  <h3 className="text-xl font-bold text-white">{title}</h3>
                  <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-steel-300">{text}</p>
                </span>
              </m.li>
            ))}
          </m.ol>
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
