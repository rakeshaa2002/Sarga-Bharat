import { m } from 'framer-motion'
import { supportSteps } from '../../data/company'
import { ease, inViewStagger, revealViewport, staggerItem } from '../../lib/motion'
import { Container } from '../ui/Container'
import { Reveal } from '../ui/Reveal'
import { SectionHeading } from '../ui/SectionHeading'

/** The technical support a requirement goes through, as four connected steps. */
export function SupportProcess() {
  return (
    <section aria-labelledby="process-title" className="border-b border-steel-200 bg-white py-20 lg:py-28">
      <Container>
        <Reveal>
          <SectionHeading
            id="process-title"
            eyebrow="Technical support"
            title="From Requirement to Running Machine"
            subtitle="Supply is one part of the job. Our technical team works with you from the first enquiry to commissioning."
          />
        </Reveal>

        <div className="relative mt-14">
          {/* the line the four steps sit on; it draws itself as the section scrolls into view */}
          <m.span
            aria-hidden="true"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={revealViewport(15)}
            transition={{ duration: 1.4, ease }}
            className="absolute top-7 right-[12.5%] left-[12.5%] hidden h-0.5 origin-left bg-gradient-to-r from-blue-700 via-cyan-400 to-orange-500 lg:block"
          />
          <m.ol {...inViewStagger} className="relative grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {supportSteps.map((step, i) => (
              <m.li key={step.title} variants={staggerItem} className="group relative flex gap-5 lg:flex-col lg:items-center lg:gap-0 lg:text-center">
                <span className="relative grid size-14 shrink-0 place-items-center rounded-full border-2 border-blue-700 bg-white text-lg font-bold text-navy-900 tabular-nums shadow-[0_0_0_6px_white] transition-[background-color,color,border-color,scale] duration-300 group-hover:scale-110 group-hover:border-orange-600 group-hover:bg-orange-600 group-hover:text-white">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="lg:mt-6 lg:px-2">
                  <h3 className="text-lg leading-snug font-bold text-navy-900">{step.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-steel-600">{step.text}</p>
                </div>
              </m.li>
            ))}
          </m.ol>
        </div>
      </Container>
    </section>
  )
}
