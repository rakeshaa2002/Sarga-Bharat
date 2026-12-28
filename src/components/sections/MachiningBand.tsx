import { m } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { whatsappLink } from '../../data/company'
import { machining } from '../../data/machining'
import { inViewStagger, staggerItem } from '../../lib/motion'
import { routes } from '../../lib/routes'
import { ButtonLink } from '../ui/Button'
import { Container } from '../ui/Container'
import { Photo } from '../ui/Photo'
import { Reveal } from '../ui/Reveal'
import { WhatsAppIcon } from '../ui/WhatsAppButton'

/** Feature on the CNC / VMC machining services, used on the home and products pages. */
export function MachiningBand() {
  return (
    <section aria-labelledby="machining-band-title" className="border-b border-steel-200 bg-white py-20 lg:py-28">
      <Container className="grid items-center gap-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:gap-16">
        <Reveal>
          <figure className="relative">
            <div className="group overflow-hidden rounded-xl border border-steel-200 bg-steel-100 shadow-tile">
              <Photo
                name={machining.image}
                widths={[480, 800, 1200]}
                sizes="(min-width: 1240px) 580px, (min-width: 1024px) 48vw, 100vw"
                alt={machining.imageAlt}
                className="aspect-[7/5] transition-transform duration-[1.2s] ease-out group-hover:scale-105"
              />
            </div>
            <figcaption className="float-slow absolute -right-2 -bottom-6 rounded-lg bg-navy-900 px-5 py-4 text-white shadow-raised sm:right-6">
              <span className="block text-2xl leading-none font-bold [font-stretch:85%]">±0.005 mm</span>
              <span className="mt-1.5 block text-xs text-steel-300">Tolerance, by part geometry and process</span>
            </figcaption>
            <span aria-hidden="true" className="absolute -top-3 -left-3 -z-10 size-28 rounded-xl border-2 border-orange-500/60" />
          </figure>
        </Reveal>

        <div>
          <Reveal>
            <p className="eyebrow">{machining.brand}</p>
            <h2 id="machining-band-title" className="mt-4 text-[2rem] leading-[1.1] font-bold tracking-[-0.015em] text-navy-900 sm:text-[2.5rem]">
              {machining.name}
            </h2>
            <p className="mt-2 text-lg font-semibold text-orange-700 italic">{machining.tagline}</p>
            <p className="mt-4 text-base leading-relaxed text-steel-600 sm:text-lg">{machining.intro}</p>
          </Reveal>

          <m.ul {...inViewStagger} className="mt-7 grid gap-x-6 gap-y-4 sm:grid-cols-2">
            {machining.capabilities.map(({ icon: Icon, title, text }) => (
              <m.li key={title} variants={staggerItem} className="flex gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-md bg-blue-50 text-blue-700">
                  <Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
                </span>
                <span>
                  <span className="block text-[15px] leading-snug font-bold text-navy-900">{title}</span>
                  <span className="mt-0.5 block text-sm leading-snug text-steel-600">{text}</span>
                </span>
              </m.li>
            ))}
          </m.ul>

          <Reveal delay={0.1} className="mt-9 flex flex-col gap-x-5 gap-y-3 sm:flex-row sm:flex-wrap sm:items-center">
            <ButtonLink to={routes.machining} size="lg">
              Explore Machining Services <ArrowRight aria-hidden="true" className="size-4" />
            </ButtonLink>
            <a
              href={whatsappLink('Hello Sarga Bharath Industries, I would like a quote for CNC / VMC machined components. I will share the drawing.')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 py-2 text-[15px] font-semibold text-[#15803d] hover:text-[#166534]"
            >
              <WhatsAppIcon className="size-5" />
              Send a drawing on WhatsApp
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </Reveal>
        </div>
      </Container>
    </section>
  )
}
