import { m } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Check, ClipboardList } from 'lucide-react'
import { Link } from 'react-router'
import { PageHeader } from '../components/layout/PageHeader'
import { BearingRange } from '../components/sections/BearingRange'
import { CtaBand } from '../components/sections/CtaBand'
import { Faq } from '../components/sections/Faq'
import { NbcBrand } from '../components/sections/NbcBrand'
import { NbcTools } from '../components/sections/NbcTools'
import { CategoryCard } from '../components/sections/ProductCategories'
import { TripleLipSeal } from '../components/sections/TripleLipSeal'
import { ArtPanel } from '../components/ui/ArtPanel'
import { ButtonLink } from '../components/ui/Button'
import { Container } from '../components/ui/Container'
import { EnquireLink } from '../components/ui/EnquireLink'
import { Photo } from '../components/ui/Photo'
import { Reveal } from '../components/ui/Reveal'
import { SectionHeading } from '../components/ui/SectionHeading'
import { SpecTable } from '../components/ui/SpecTable'
import { WhatsAppIcon } from '../components/ui/WhatsAppButton'
import { useEnquiry } from '../context/enquiry-context'
import { NBC_BEARINGS_ID, UNITS_ID, productCategories, type ProductCategory } from '../data/catalogue'
import { company, whatsappLink } from '../data/company'
import { rangeLabel } from '../data/enquiry'
import { machining } from '../data/machining'
import { ease, inViewStagger, staggerItem } from '../lib/motion'
import { routes } from '../lib/routes'

const columns: Record<number, string> = {
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
  5: 'sm:grid-cols-3 lg:grid-cols-5',
  6: 'sm:grid-cols-2 lg:grid-cols-3',
}

/** One product family from the brochure: benefits, range, technical table, applications and a selection guide. */
export function CategoryPage({ category }: { category: ProductCategory }) {
  const { requestInterest } = useEnquiry()
  const isBearings = category.id === NBC_BEARINGS_ID
  const index = productCategories.findIndex((c) => c.id === category.id)
  // the next three families, wrapping round the list
  const related = [1, 2, 3].map((step) => productCategories[(index + step) % productCategories.length])
  const whatsapp = whatsappLink(`Hello Sarga Bharath Industries, I would like a quote for ${category.name}.`)
  const tint = (alternate: boolean) => (alternate ? 'bg-steel-50' : 'bg-white')

  return (
    <>
      <PageHeader
        eyebrow={category.tagline}
        title={category.name}
        subtitle={category.intro}
        crumbs={[{ label: 'Products', to: routes.products }, { label: category.shortName }]}
        art={<ArtPanel kind={category.art} caption={category.shortName} />}
      >
        <m.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease }}
          className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"
        >
          <ButtonLink to={routes.contact} size="lg" onClick={() => requestInterest(category.name)}>
            Request a Quote
          </ButtonLink>
          {isBearings ? (
            <ButtonLink to={routes.nbcNumbers} size="lg" variant="outline-light">
              Find a Part Number
            </ButtonLink>
          ) : (
            <ButtonLink href="#range" size="lg" variant="outline-light">
              View the Range
            </ButtonLink>
          )}
          {category.brand && (
            <span className="flex items-center gap-3 border-white/15 py-1 sm:ml-2 sm:border-l sm:pl-5">
              <span className="leading-tight">
                <span className="block text-[11px] font-semibold tracking-wider text-cyan-400 uppercase">{category.brandNote}</span>
                <span className="block text-base font-bold text-white">{category.brand}</span>
              </span>
            </span>
          )}
        </m.div>
      </PageHeader>

      {/* photograph and key benefits */}
      <section aria-labelledby="benefits-title" className="border-b border-steel-200 bg-white py-16 lg:py-24">
        <Container className="grid items-center gap-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:gap-16">
          <Reveal>
            <figure className="relative">
              <div className="group sheen overflow-hidden rounded-xl border border-steel-200 bg-steel-100 shadow-tile">
                <Photo
                  name={category.image}
                  widths={[480, 800, 1200]}
                  sizes="(min-width: 1240px) 580px, (min-width: 1024px) 48vw, 100vw"
                  alt={category.imageAlt}
                  loading="eager"
                  className="aspect-[4/3] transition-transform duration-[1.2s] ease-out group-hover:scale-105"
                />
              </div>
              <span aria-hidden="true" className="absolute -bottom-3 -left-3 -z-10 size-28 rounded-xl border-2 border-orange-500/60" />
            </figure>
          </Reveal>

          <div>
            <Reveal>
              <p className="eyebrow">{category.brand ?? category.shortName}</p>
              <h2 id="benefits-title" className="mt-4 text-[2rem] leading-[1.1] font-bold tracking-[-0.015em] text-navy-900 sm:text-[2.4rem]">
                Key Benefits
              </h2>
              <p className="mt-4 text-base leading-relaxed text-steel-600 sm:text-lg">{category.summary}</p>
            </Reveal>

            <m.ul {...inViewStagger} className="mt-7 grid gap-x-6 gap-y-5 sm:grid-cols-2">
              {category.benefits.map(({ icon: Icon, title, text }) => (
                <m.li key={title} variants={staggerItem} className="group flex gap-3.5">
                  <span className="grid size-11 shrink-0 place-items-center rounded-md bg-blue-50 text-blue-700 transition-colors duration-300 group-hover:bg-orange-600 group-hover:text-white">
                    <Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
                  </span>
                  <span className={text ? '' : 'self-center'}>
                    <span className="block text-[15px] leading-snug font-bold text-navy-900">{title}</span>
                    {text && <span className="mt-0.5 block text-sm leading-snug text-steel-600">{text}</span>}
                  </span>
                </m.li>
              ))}
            </m.ul>

            <Reveal delay={0.1} className="mt-9 flex flex-col gap-x-5 gap-y-3 sm:flex-row sm:flex-wrap sm:items-center">
              <ButtonLink to={routes.contact} size="lg" onClick={() => requestInterest(category.name)}>
                Enquire Now
              </ButtonLink>
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 py-2 text-[15px] font-semibold text-[#15803d] hover:text-[#166534]"
              >
                <WhatsAppIcon className="size-5" />
                Ask on WhatsApp
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </Reveal>
          </div>
        </Container>
      </section>

      {isBearings && <NbcTools />}

      {/* product range and technical table */}
      <section id="range" aria-labelledby="range-title" className="scroll-mt-20 border-b border-steel-200 bg-steel-50 py-16 lg:py-24">
        <Container>
          <Reveal>
            <SectionHeading
              id="range-title"
              eyebrow="What we supply"
              title={category.rangeTitle}
              subtitle={isBearings ? 'Start with the six main groups, or see every bearing type further down the page.' : undefined}
            />
          </Reveal>

          <m.ul {...inViewStagger} className={`mt-10 grid gap-5 ${columns[category.range.length] ?? 'sm:grid-cols-2 lg:grid-cols-3'}`}>
            {category.range.map((item, i) => (
              <m.li key={item.name} variants={staggerItem}>
                <article className="group relative flex h-full flex-col rounded-lg border border-steel-200 bg-white p-6 transition-[border-color,box-shadow,translate] duration-300 hover:-translate-y-1 hover:border-blue-600/50 hover:shadow-raised">
                  <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 rounded-t-lg bg-orange-500 transition-transform duration-500 group-hover:scale-x-100" />
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-sm font-bold text-blue-700 tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                    {item.code && <span className="rounded-sm bg-navy-900 px-2 py-1 text-xs leading-none font-semibold text-white">{item.code}</span>}
                  </div>
                  <h3 className="mt-3 text-lg leading-snug font-bold text-navy-900">
                    {item.href ? (
                      <Link to={item.href} className="after:absolute after:inset-0 after:rounded-lg hover:text-blue-700">
                        {item.name}
                      </Link>
                    ) : (
                      item.name
                    )}
                  </h3>
                  {item.text && <p className="mt-2 text-[15px] leading-relaxed text-steel-600">{item.text}</p>}
                  {item.points && (
                    <ul className="mt-3 space-y-2 text-[15px] leading-snug text-steel-600">
                      {item.points.map((point) => (
                        <li key={point} className="flex gap-2.5">
                          <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-blue-700" strokeWidth={2.5} />
                          {point}
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-auto pt-5 text-sm">
                    {item.href ? (
                      <span className="inline-flex items-center gap-1.5 font-semibold text-blue-700">
                        View details
                        <ArrowUpRight aria-hidden="true" className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    ) : (
                      <EnquireLink interest={rangeLabel(item)} label={`Enquire now about ${item.name}`}>
                        Enquire now
                      </EnquireLink>
                    )}
                  </div>
                </article>
              </m.li>
            ))}
          </m.ul>

          <div className="mt-12 grid items-start gap-8 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
            <Reveal>
              <SpecTable table={category.specs} id="specs-title" />
              <p className="mt-3 text-sm text-steel-600">Figures are the ranges available; the specification for your part is confirmed on enquiry.</p>
            </Reveal>

            <Reveal delay={0.1} className="lg:sticky lg:top-28">
              <aside aria-labelledby="checklist-title" className="on-dark relative overflow-hidden rounded-lg bg-navy-900 p-6 text-white sm:p-7">
                <div aria-hidden="true" className="blueprint-grid pointer-events-none absolute inset-0 opacity-60" />
                <div className="relative">
                  <span className="grid size-11 place-items-center rounded-md bg-white/10 text-cyan-400 ring-1 ring-white/15">
                    <ClipboardList aria-hidden="true" className="size-5" strokeWidth={1.75} />
                  </span>
                  <h3 id="checklist-title" className="mt-4 text-xl leading-snug font-bold [font-stretch:88%]">
                    For a quick quotation
                  </h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-steel-300">Send us {category.enquiryHint}.</p>
                  <div className="mt-6 flex flex-col gap-3">
                    <ButtonLink to={routes.contact} onClick={() => requestInterest(category.name)}>
                      Request a Quote
                    </ButtonLink>
                    <a
                      href={whatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-11 items-center justify-center gap-2 rounded bg-[#15803d] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#166534]"
                    >
                      <WhatsAppIcon className="size-[18px]" />
                      WhatsApp {company.whatsapp.display}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </div>
                </div>
              </aside>
            </Reveal>
          </div>
        </Container>
      </section>

      {isBearings && <BearingRange />}
      {category.id === UNITS_ID && <TripleLipSeal />}

      {/* applications, suitable industries and the feature row */}
      <section aria-labelledby="applications-title" className={`border-b border-steel-200 py-16 lg:py-24 ${tint(isBearings)}`}>
        <Container>
          <Reveal>
            <SectionHeading
              id="applications-title"
              eyebrow="Where it is used"
              title="Applications"
              aside={
                <ButtonLink to={routes.industries} variant="secondary">
                  Industries we serve <ArrowRight aria-hidden="true" className="size-4" />
                </ButtonLink>
              }
            />
          </Reveal>

          <m.ul {...inViewStagger} className={`mt-10 grid grid-cols-2 gap-4 sm:gap-5 ${category.applications.length % 3 === 0 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`}>
            {category.applications.map(({ label, note, image, alt }) => (
              <m.li key={label} variants={staggerItem} className="group relative overflow-hidden rounded-lg bg-navy-900">
                <Photo
                  name={image}
                  widths={[400, 720]}
                  sizes="(min-width: 1240px) 390px, (min-width: 1024px) 31vw, 46vw"
                  alt={alt}
                  className="aspect-[4/3] transition-transform duration-[900ms] ease-out group-hover:scale-110"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-navy-950/95 via-navy-950/25 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-3.5 text-white sm:p-5">
                  <span className="block text-[15px] leading-tight font-bold sm:text-lg">{label}</span>
                  {note && <span className="mt-0.5 block text-xs text-steel-300 sm:text-sm">{note}</span>}
                </span>
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-orange-500 transition-transform duration-500 group-hover:scale-x-100" />
              </m.li>
            ))}
          </m.ul>

          {category.industries && (
            <Reveal className="mt-8 flex flex-wrap items-center gap-2.5">
              <span className="mr-1 text-sm font-bold text-navy-900">Suitable industries</span>
              {category.industries.map((industry) => (
                <span key={industry} className="rounded-full border border-steel-200 bg-white px-3.5 py-1.5 text-sm font-medium text-navy-900">
                  {industry}
                </span>
              ))}
            </Reveal>
          )}

          {category.highlights && (
            <div className="mt-14">
              <Reveal>
                <h3 className="eyebrow">{category.highlightsTitle}</h3>
              </Reveal>
              <m.ul
                {...inViewStagger}
                className={`mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-steel-200 bg-steel-200 ${category.highlights.length === 6 ? 'sm:grid-cols-3 lg:grid-cols-6' : 'sm:grid-cols-3 max-lg:*:last:col-span-2 lg:grid-cols-5'}`}
              >
                {category.highlights.map(({ icon: Icon, title }) => (
                  <m.li key={title} variants={staggerItem} className="group flex flex-col items-center gap-3 bg-white px-4 py-6 text-center transition-colors duration-300 hover:bg-blue-50/70">
                    <Icon aria-hidden="true" className="size-7 text-blue-700 transition-[color,scale] duration-300 group-hover:scale-110 group-hover:text-orange-600" strokeWidth={1.5} />
                    <span className="text-sm leading-snug font-semibold text-navy-900">{title}</span>
                  </m.li>
                ))}
              </m.ul>
            </div>
          )}
        </Container>
      </section>

      {/* selection guide */}
      <section aria-labelledby="guide-title" className={`border-b border-steel-200 py-16 lg:py-24 ${tint(!isBearings)}`}>
        <Container>
          <Reveal>
            <SectionHeading
              id="guide-title"
              eyebrow="Selection guide"
              title={category.guideTitle}
              subtitle="General guidance to help you specify. Our technical team confirms the selection for your application."
            />
          </Reveal>
          <m.ol {...inViewStagger} className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {category.guide.map((point, i) => (
              <m.li
                key={point.title}
                variants={staggerItem}
                className={`group relative overflow-hidden rounded-lg border border-steel-200 p-6 transition-[border-color,box-shadow,translate] duration-300 hover:-translate-y-1 hover:border-blue-600/50 hover:shadow-raised ${tint(isBearings)}`}
              >
                <span aria-hidden="true" className="text-4xl leading-none font-bold text-blue-700/20 tabular-nums transition-colors duration-300 group-hover:text-orange-500">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-3 text-[17px] leading-snug font-bold text-navy-900">{point.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-steel-600">{point.text}</p>
              </m.li>
            ))}
          </m.ol>
        </Container>
      </section>

      {isBearings && <NbcBrand />}

      <Faq faqs={category.faqs} title={`${category.shortName}: Common Questions`} tone={isBearings ? 'tint' : 'white'} />

      {/* the rest of the portfolio */}
      <section aria-labelledby="related-title" className={`border-b border-steel-200 py-16 lg:py-24 ${tint(!isBearings)}`}>
        <Container>
          <Reveal>
            <SectionHeading
              id="related-title"
              eyebrow="More from our range"
              title="Related Products"
              aside={
                <ButtonLink to={routes.products} variant="secondary">
                  All products <ArrowRight aria-hidden="true" className="size-4" />
                </ButtonLink>
              }
            />
          </Reveal>
          <m.ul {...inViewStagger} className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((c) => (
              <m.li key={c.id} variants={staggerItem}>
                <CategoryCard category={c} index={productCategories.indexOf(c)} compact />
              </m.li>
            ))}
          </m.ul>
          <Reveal className="mt-8">
            <Link
              to={routes.machining}
              className="group flex flex-col gap-2 rounded-lg border border-dashed border-steel-300 bg-white px-6 py-5 transition-colors hover:border-blue-600 sm:flex-row sm:items-center sm:justify-between"
            >
              <span>
                <span className="block text-[15px] font-bold text-navy-900">{machining.name}</span>
                <span className="block text-sm text-steel-600">{machining.summary}</span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-blue-700">
                Explore machining
                <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-300 group-hover:translate-x-1.5" />
              </span>
            </Link>
          </Reveal>
        </Container>
      </section>

      <CtaBand interest={category.name} title={`Get a Quote for ${category.shortName}`} text={`Send us ${category.enquiryHint}. Our ${company.location} team will get back to you with a quotation.`} />
    </>
  )
}
