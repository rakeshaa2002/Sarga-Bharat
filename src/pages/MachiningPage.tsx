import { m } from 'framer-motion'
import { Check, CheckCircle2 } from 'lucide-react'
import { PageHeader } from '../components/layout/PageHeader'
import { CtaBand } from '../components/sections/CtaBand'
import { Faq } from '../components/sections/Faq'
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
import { company, whatsappLink } from '../data/company'
import { machining } from '../data/machining'
import { ease, inViewStagger, staggerItem } from '../lib/motion'
import { routes } from '../lib/routes'

const drawingMessage = 'Hello Sarga Bharath Industries, I would like a quote for CNC / VMC machined components. I will share the drawing.'

/** CNC / VMC machining services from the Hyperprecision Components page of the brochure. */
export function MachiningPage() {
  const { requestInterest } = useEnquiry()

  return (
    <>
      <PageHeader
        eyebrow={machining.tagline}
        title={machining.name}
        subtitle={machining.intro}
        crumbs={[{ label: machining.shortName }]}
        art={<ArtPanel kind="cnc" caption="Vertical machining centre" />}
      >
        <m.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease }}
          className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"
        >
          <ButtonLink to={routes.contact} size="lg" onClick={() => requestInterest(machining.name)}>
            Request a Machining Quote
          </ButtonLink>
          <a
            href={whatsappLink(drawingMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-13 items-center justify-center gap-2 rounded bg-[#15803d] px-6 font-semibold text-white transition-colors hover:bg-[#166534]"
          >
            <WhatsAppIcon className="size-5" />
            Send a Drawing
            <span className="sr-only"> on WhatsApp (opens in a new tab)</span>
          </a>
        </m.div>
        <m.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3, ease }}
          className="mt-6 text-sm leading-relaxed text-steel-300"
        >
          <span className="font-bold text-white">{machining.brand}</span>
          <span aria-hidden="true" className="mx-2.5 text-steel-400">
            |
          </span>
          {machining.brandNote}
        </m.p>
      </PageHeader>

      {/* headline figures from the technical table */}
      <section aria-label="Machining capability at a glance" className="border-b border-steel-200 bg-white">
        <Container>
          <m.dl {...inViewStagger} className="grid grid-cols-2 lg:grid-cols-4">
            {machining.figures.map(({ value, label }, i) => (
              <m.div
                key={label}
                variants={staggerItem}
                className={`group relative flex flex-col-reverse justify-end px-2 py-8 sm:px-6 lg:py-10 ${i % 2 === 1 ? 'border-l border-steel-200' : ''} ${
                  i > 1 ? 'border-t border-steel-200 lg:border-t-0' : ''
                } ${i === 2 ? 'lg:border-l' : ''}`}
              >
                <dt className="text-[13px] leading-snug text-steel-600 sm:text-sm">{label}</dt>
                <dd className="mb-2 text-[1.6rem] leading-none font-bold tracking-[-0.02em] text-blue-700 [font-stretch:82%] sm:text-[2.2rem]">{value}</dd>
                <span aria-hidden="true" className="absolute inset-x-2 bottom-0 h-[3px] origin-left scale-x-0 bg-orange-500 transition-transform duration-500 group-hover:scale-x-100 sm:inset-x-6" />
              </m.div>
            ))}
          </m.dl>
        </Container>
      </section>

      {/* capabilities */}
      <section aria-labelledby="capabilities-title" className="border-b border-steel-200 bg-white py-16 lg:py-24">
        <Container className="grid items-center gap-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:gap-16">
          <Reveal>
            <figure className="relative">
              <div className="group sheen overflow-hidden rounded-xl border border-steel-200 bg-steel-100 shadow-tile">
                <Photo
                  name={machining.image}
                  widths={[480, 800, 1200]}
                  sizes="(min-width: 1240px) 580px, (min-width: 1024px) 48vw, 100vw"
                  alt={machining.imageAlt}
                  loading="eager"
                  className="aspect-[7/5] transition-transform duration-[1.2s] ease-out group-hover:scale-105"
                />
              </div>
              <span aria-hidden="true" className="absolute -bottom-3 -left-3 -z-10 size-28 rounded-xl border-2 border-orange-500/60" />
            </figure>
          </Reveal>

          <div>
            <Reveal>
              <p className="eyebrow">Our capabilities</p>
              <h2 id="capabilities-title" className="mt-4 text-[2rem] leading-[1.1] font-bold tracking-[-0.015em] text-navy-900 sm:text-[2.4rem]">
                From Prototype to Production
              </h2>
              <p className="mt-4 text-base leading-relaxed text-steel-600 sm:text-lg">{machining.summary}</p>
            </Reveal>
            <m.ul {...inViewStagger} className="mt-7 space-y-4">
              {machining.capabilities.map(({ icon: Icon, title, text }) => (
                <m.li key={title} variants={staggerItem} className="group flex gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-md bg-blue-50 text-blue-700 transition-colors duration-300 group-hover:bg-orange-600 group-hover:text-white">
                    <Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
                  </span>
                  <span>
                    <span className="block text-base leading-snug font-bold text-navy-900">{title}</span>
                    <span className="mt-0.5 block text-[15px] leading-snug text-steel-600">{text}</span>
                  </span>
                </m.li>
              ))}
            </m.ul>
          </div>
        </Container>
      </section>

      {/* services */}
      <section id="services" aria-labelledby="services-title" className="scroll-mt-20 border-b border-steel-200 bg-steel-50 py-16 lg:py-24">
        <Container>
          <Reveal>
            <SectionHeading
              id="services-title"
              eyebrow="Our services"
              title="Machining Services"
              subtitle="Milling, turning, workholding and assembly from one supplier, so a component can move from drawing to ready-to-use sub-assembly."
            />
          </Reveal>
          <m.ul {...inViewStagger} className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {machining.services.map((service, i) => (
              <m.li key={service.name} variants={staggerItem}>
                <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-steel-200 bg-white transition-[border-color,box-shadow,translate] duration-300 hover:-translate-y-1 hover:border-blue-600/50 hover:shadow-raised">
                  <div className="relative overflow-hidden bg-navy-900">
                    <Photo
                      name={service.image}
                      widths={[400, 720]}
                      sizes="(min-width: 1240px) 290px, (min-width: 1024px) 23vw, (min-width: 640px) 46vw, 92vw"
                      alt={service.alt}
                      className="aspect-[16/10] transition-transform duration-[900ms] ease-out group-hover:scale-110"
                    />
                    <span className="absolute top-3 left-3 rounded-sm bg-navy-900/90 px-2 py-1 text-xs leading-none font-bold text-white tabular-nums backdrop-blur-sm">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-[17px] leading-snug font-bold text-navy-900">{service.name}</h3>
                    <ul className="mt-3 flex-1 space-y-2 text-sm leading-snug text-steel-600">
                      {service.points.map((point) => (
                        <li key={point} className="flex gap-2.5">
                          <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-blue-700" strokeWidth={2.5} />
                          {point}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-5 border-t border-steel-200 pt-4 text-sm">
                      <EnquireLink interest={service.name} label={`Enquire now about ${service.name}`}>
                        Enquire now
                      </EnquireLink>
                    </div>
                  </div>
                </article>
              </m.li>
            ))}
          </m.ul>
        </Container>
      </section>

      {/* technical table and infrastructure */}
      <section aria-labelledby="infrastructure-title" className="border-b border-steel-200 bg-white py-16 lg:py-24">
        <Container className="grid items-start gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12">
          <Reveal>
            <SpecTable table={machining.specs} id="machining-specs-title" />
            <p className="mt-3 text-sm text-steel-600">Achievable tolerance and finish depend on the part geometry, material and process; they are confirmed against your drawing.</p>
          </Reveal>

          <div>
            <Reveal>
              <p className="eyebrow">Infrastructure</p>
              <h2 id="infrastructure-title" className="mt-4 text-2xl leading-tight font-bold text-navy-900 sm:text-[1.75rem]">
                Machines and Metrology
              </h2>
            </Reveal>
            <m.ul {...inViewStagger} className="mt-6 space-y-4">
              {machining.infrastructure.map((item) => (
                <m.li
                  key={item.name}
                  variants={staggerItem}
                  className="group flex items-center gap-4 overflow-hidden rounded-lg border border-steel-200 bg-steel-50 transition-[border-color,background-color] duration-300 hover:border-blue-600/50 hover:bg-white"
                >
                  <span className="block w-32 shrink-0 self-stretch overflow-hidden bg-navy-900 sm:w-40">
                    <Photo name={item.image} widths={[400, 720]} sizes="160px" alt={item.alt} className="aspect-[4/3] transition-transform duration-[900ms] ease-out group-hover:scale-110" />
                  </span>
                  <span className="py-3 pr-4">
                    <span className="block text-base leading-snug font-bold text-navy-900">{item.name}</span>
                    <span className="mt-0.5 block text-sm text-steel-600">{item.note}</span>
                  </span>
                </m.li>
              ))}
            </m.ul>
          </div>
        </Container>
      </section>

      {/* quality, industries and advantages */}
      <section aria-labelledby="quality-title" className="on-dark relative overflow-hidden bg-navy-950 py-16 text-white lg:py-24">
        <div aria-hidden="true" className="blueprint-grid pointer-events-none absolute inset-0 opacity-70" />
        <Container className="relative">
          <Reveal>
            <SectionHeading
              id="quality-title"
              eyebrow="Quality & certifications"
              title="Inspected, Documented, Delivered"
              subtitle="In-process and final inspection with CMM, VMM and precision gauges, and the documentation your quality team asks for."
              tone="dark"
            />
          </Reveal>

          <m.ul {...inViewStagger} className="mt-10 grid gap-4 md:grid-cols-3">
            {machining.quality.map(({ icon: Icon, title, text }) => (
              <m.li
                key={title}
                variants={staggerItem}
                className="group rounded-lg border border-white/10 bg-white/[0.04] p-6 transition-[border-color,background-color,translate] duration-300 hover:-translate-y-1 hover:border-cyan-400/60 hover:bg-white/[0.08]"
              >
                <span className="grid size-12 place-items-center rounded-md bg-white/10 text-cyan-400 ring-1 ring-white/15 transition-colors duration-300 group-hover:bg-orange-600 group-hover:text-white group-hover:ring-orange-600">
                  <Icon aria-hidden="true" className="size-6" strokeWidth={1.6} />
                </span>
                <h3 className="mt-5 text-lg font-bold text-white">{title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-steel-300">{text}</p>
              </m.li>
            ))}
          </m.ul>

          <div className="mt-12 grid gap-10 border-t border-white/10 pt-10 lg:grid-cols-2 lg:gap-16">
            <Reveal>
              <h3 className="eyebrow">Industries we serve</h3>
              <ul className="mt-5 flex flex-wrap gap-2.5">
                {machining.industries.map((industry) => (
                  <li key={industry} className="rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-sm font-semibold text-steel-200">
                    {industry}
                  </li>
                ))}
              </ul>
              <div className="mt-7">
                <ButtonLink to={routes.industries} variant="outline-light">
                  All industries
                </ButtonLink>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <h3 className="eyebrow">Why {machining.brand}</h3>
              <ul className="mt-5 space-y-3.5 text-base text-steel-200">
                {machining.advantages.map((advantage) => (
                  <li key={advantage} className="flex gap-3">
                    <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-orange-400" />
                    {advantage}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* what to send */}
      <section aria-labelledby="quote-guide-title" className="border-b border-steel-200 bg-steel-50 py-16 lg:py-24">
        <Container>
          <Reveal>
            <SectionHeading
              id="quote-guide-title"
              eyebrow="Getting a quote"
              title={machining.guideTitle}
              subtitle={`The more complete the enquiry, the faster our ${company.location} team can respond.`}
            />
          </Reveal>
          <m.ol {...inViewStagger} className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {machining.guide.map((point, i) => (
              <m.li
                key={point.title}
                variants={staggerItem}
                className="group rounded-lg border border-steel-200 bg-white p-6 transition-[border-color,box-shadow,translate] duration-300 hover:-translate-y-1 hover:border-blue-600/50 hover:shadow-raised"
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

      <Faq faqs={machining.faqs} title="CNC Machining: Common Questions" />

      <CtaBand interest={machining.name} title="Have a Drawing? Send It for a Quote" text="Share the drawing, material, quantity and inspection needs, and we will get back to you with a quotation." />
    </>
  )
}
