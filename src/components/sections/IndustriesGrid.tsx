import { m } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { industries, industriesTagline } from '../../data/industries'
import { inViewStagger, staggerItem } from '../../lib/motion'
import { industryPath, routes } from '../../lib/routes'
import { ButtonLink } from '../ui/Button'
import { Container } from '../ui/Container'
import { Photo } from '../ui/Photo'
import { Reveal } from '../ui/Reveal'
import { SectionHeading } from '../ui/SectionHeading'

const photoSizes = '(min-width: 1240px) 290px, (min-width: 1024px) 23vw, (min-width: 640px) 46vw, 92vw'

/**
 * The twelve industries from the brochure. On the home page they are compact photo tiles that link to the
 * Industries page; on that page each is a full card with its description.
 */
export function IndustriesGrid({ preview = false }: { preview?: boolean }) {
  return (
    <section id="industries" aria-labelledby="industries-title" className="border-b border-steel-200 bg-steel-50 py-20 lg:py-28">
      <Container>
        <Reveal>
          <SectionHeading
            id="industries-title"
            eyebrow={preview ? industriesTagline : 'Where our products work'}
            title={preview ? 'Industries We Serve' : 'Twelve Industries, One Partner'}
            subtitle={preview ? 'Components, machining and engineering support for the industries that keep India manufacturing.' : 'Bearings, power transmission, linear motion, cutting tools and machined parts, matched to how each industry runs its machines.'}
            aside={
              preview ? (
                <ButtonLink to={routes.industries} variant="secondary">
                  All industries <ArrowRight aria-hidden="true" className="size-4" />
                </ButtonLink>
              ) : undefined
            }
          />
        </Reveal>

        {preview ? (
          <m.ul {...inViewStagger} className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {industries.map(({ id, name, icon: Icon, image, alt }) => (
              <m.li key={id} variants={staggerItem}>
                <Link to={industryPath(id)} className="group relative block aspect-[4/3] overflow-hidden rounded-lg bg-navy-900 sm:aspect-[16/10]">
                  <Photo name={image} widths={[400, 720]} sizes={photoSizes} alt={alt} className="transition-transform duration-[900ms] ease-out group-hover:scale-110" />
                  <span className="absolute inset-0 bg-gradient-to-t from-navy-950/95 via-navy-950/35 to-transparent transition-opacity duration-300 group-hover:from-navy-950" />
                  <span className="absolute inset-x-0 bottom-0 flex items-center gap-2.5 p-3 text-white sm:p-4">
                    <span className="grid size-8 shrink-0 place-items-center rounded-md bg-white/15 ring-1 ring-white/25 backdrop-blur-sm transition-colors duration-300 group-hover:bg-orange-600 group-hover:ring-orange-600">
                      <Icon aria-hidden="true" className="size-4" strokeWidth={1.75} />
                    </span>
                    <span className="text-sm leading-tight font-bold sm:text-base">{name}</span>
                  </span>
                </Link>
              </m.li>
            ))}
          </m.ul>
        ) : (
          <m.ul {...inViewStagger} className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {industries.map(({ id, name, text, icon: Icon, image, alt }) => (
              <m.li key={id} variants={staggerItem}>
                <article
                  id={`industry-${id}`}
                  data-highlight
                  aria-labelledby={`industry-${id}-title`}
                  className="group flex h-full scroll-mt-4 flex-col overflow-hidden rounded-lg border border-steel-200 bg-white transition-[border-color,box-shadow,translate] duration-300 hover:-translate-y-1 hover:border-blue-600/50 hover:shadow-raised"
                >
                  <div className="relative aspect-[2/1] overflow-hidden bg-navy-900">
                    <Photo name={image} widths={[400, 720]} sizes={photoSizes} alt={alt} className="transition-transform duration-[900ms] ease-out group-hover:scale-110" />
                    <span className="absolute inset-0 bg-gradient-to-t from-navy-950/60 to-transparent" />
                  </div>
                  <div className="relative flex flex-1 flex-col p-5 pt-8">
                    <span className="absolute -top-6 left-5 grid size-12 place-items-center rounded-lg bg-navy-900 text-white shadow-raised ring-4 ring-white transition-colors duration-300 group-hover:bg-orange-600">
                      <Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
                    </span>
                    <h3 id={`industry-${id}-title`} className="text-lg font-bold text-navy-900">
                      {name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-steel-600">{text}</p>
                  </div>
                </article>
              </m.li>
            ))}
          </m.ul>
        )}
      </Container>
    </section>
  )
}
