import { m } from 'framer-motion'
import { Compass, HeartHandshake, Telescope } from 'lucide-react'
import { company, credentials } from '../../data/company'
import { brochure } from '../../data/downloads'
import { inViewStagger, staggerItem } from '../../lib/motion'
import { routes } from '../../lib/routes'
import { ButtonLink } from '../ui/Button'
import { Container } from '../ui/Container'
import { DownloadButton } from '../ui/DownloadButton'
import { Photo } from '../ui/Photo'
import { Reveal } from '../ui/Reveal'

const statements = [
  { icon: Telescope, title: 'Vision', text: company.vision },
  { icon: Compass, title: 'Mission', text: company.mission },
  { icon: HeartHandshake, title: 'Values', text: company.values },
]

/** Company profile from the brochure, with the vision, mission and values statements. */
export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="border-b border-steel-200 bg-white py-20 lg:py-28">
      <Container className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
        <Reveal>
          <figure className="relative">
            <div className="group aspect-[4/3] overflow-hidden rounded-xl border border-steel-200 bg-navy-900 shadow-tile">
              <Photo
                name="about-facility"
                widths={[480, 800, 1200]}
                sizes="(min-width: 1240px) 560px, (min-width: 1024px) 45vw, 100vw"
                alt="Rows of CNC machines on a clean, modern shop floor"
                className="transition-transform duration-[1.2s] ease-out group-hover:scale-105"
              />
            </div>
            <span aria-hidden="true" className="absolute -right-3 -bottom-3 -z-10 size-32 rounded-xl border-2 border-orange-500/60" />
            <figcaption className="float-slow absolute -bottom-5 left-5 rounded-lg bg-navy-900 px-5 py-3.5 text-white shadow-raised">
              <span className="block text-[11px] font-semibold tracking-wider text-cyan-400 uppercase">{company.motto}</span>
              <span className="mt-0.5 block text-sm font-bold">{company.tagline}</span>
            </figcaption>
          </figure>
        </Reveal>

        <div>
          <Reveal>
            <p className="eyebrow">Company profile</p>
            <h2 id="about-title" className="mt-4 text-[2rem] leading-[1.1] font-bold tracking-[-0.015em] text-navy-900 sm:text-[2.6rem]">
              {company.aboutHeadline}
            </h2>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="mt-6 space-y-4 text-base leading-relaxed text-steel-600 sm:text-lg">
              {company.profile.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </Reveal>

          <m.ul {...inViewStagger} className="mt-8 grid gap-3 sm:grid-cols-2">
            {credentials.map(({ icon: Icon, title, text }) => (
              <m.li
                key={title}
                variants={staggerItem}
                className="group flex items-center gap-3.5 rounded-lg border border-steel-200 bg-steel-50 p-4 transition-[border-color,background-color] duration-300 hover:border-blue-600/50 hover:bg-white"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-md bg-white text-blue-700 ring-1 ring-steel-200 transition-colors duration-300 group-hover:bg-blue-700 group-hover:text-white">
                  <Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
                </span>
                <span>
                  <span className="block text-[15px] leading-snug font-bold text-navy-900">{title}</span>
                  <span className="block text-[13px] leading-snug text-steel-600">{text}</span>
                </span>
              </m.li>
            ))}
          </m.ul>

          <Reveal delay={0.15}>
            <figure className="mt-8 border-l-2 border-orange-500 pl-5">
              <blockquote>
                <p className="text-xl leading-snug font-bold text-navy-900 [font-stretch:88%] sm:text-2xl">{company.philosophy}</p>
              </blockquote>
              <figcaption className="mt-1.5 text-sm text-steel-600">Our philosophy</figcaption>
            </figure>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <ButtonLink to={routes.contact} size="lg">
                Contact Our Team
              </ButtonLink>
              <ButtonLink to={routes.products} size="lg" variant="secondary">
                Explore Products
              </ButtonLink>
              <DownloadButton file={brochure} label="Download Brochure" size="lg" variant="secondary" />
            </div>
          </Reveal>
        </div>

        {/* Vision, mission and values, in the company's own words */}
        <m.ul
          {...inViewStagger}
          className="mt-6 grid gap-px overflow-hidden rounded-lg border border-steel-200 bg-steel-200 md:grid-cols-3 lg:col-span-2"
        >
          {statements.map(({ icon: Icon, title, text }) => (
            <m.li key={title} variants={staggerItem} className="group bg-white p-6 transition-colors duration-300 hover:bg-steel-50 sm:p-8">
              <div className="flex items-center gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-md bg-blue-50 text-blue-700 transition-colors duration-300 group-hover:bg-orange-600 group-hover:text-white">
                  <Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
                </span>
                <h3 className="text-lg font-bold text-navy-900">{title}</h3>
              </div>
              <p className="mt-4 text-[15px] leading-relaxed text-steel-600">{text}</p>
            </m.li>
          ))}
        </m.ul>
      </Container>
    </section>
  )
}
