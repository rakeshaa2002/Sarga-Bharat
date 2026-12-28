import { m } from 'framer-motion'
import { Plus } from 'lucide-react'
import { useId, useState } from 'react'
import type { Faq as FaqItem } from '../../data/catalogue'
import { company, whatsappLink } from '../../data/company'
import { ease } from '../../lib/motion'
import { routes } from '../../lib/routes'
import { ButtonLink } from '../ui/Button'
import { Container } from '../ui/Container'
import { Reveal } from '../ui/Reveal'
import { WhatsAppIcon } from '../ui/WhatsAppButton'

interface FaqProps {
  faqs: FaqItem[]
  title?: string
  subtitle?: string
  /** background of the section */
  tone?: 'white' | 'tint'
}

/**
 * Questions and answers as an accordion. Every answer stays in the page (collapsed, not removed), so it is
 * in the pre-rendered HTML that search engines read; the same text is published as FAQ structured data.
 */
export function Faq({ faqs, title = 'Frequently Asked Questions', subtitle, tone = 'white' }: FaqProps) {
  const [open, setOpen] = useState(0)
  const uid = useId()

  return (
    <section aria-labelledby={`${uid}-title`} className={`border-b border-steel-200 py-20 lg:py-24 ${tone === 'tint' ? 'bg-steel-50' : 'bg-white'}`}>
      <Container className="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
        <Reveal>
          <p className="eyebrow">Questions</p>
          <h2 id={`${uid}-title`} className="mt-4 text-[2rem] leading-[1.1] font-bold tracking-[-0.015em] text-navy-900 sm:text-[2.4rem]">
            {title}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-steel-600">
            {subtitle ?? `Can't see your question? Our ${company.location} team answers enquiries on WhatsApp, phone and email.`}
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
            <ButtonLink to={routes.contact}>Ask a question</ButtonLink>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center gap-2 rounded border border-[#15803d]/40 px-5 text-[15px] font-semibold text-[#15803d] transition-colors hover:border-[#15803d] hover:bg-success-50"
            >
              <WhatsAppIcon className="size-[18px]" />
              WhatsApp us
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <ul className="divide-y divide-steel-200 overflow-hidden rounded-lg border border-steel-200 bg-white">
            {faqs.map((faq, i) => {
              const isOpen = open === i
              return (
                <li key={faq.q}>
                  <h3>
                    <button
                      type="button"
                      id={`${uid}-q${i}`}
                      aria-expanded={isOpen}
                      aria-controls={`${uid}-a${i}`}
                      onClick={() => setOpen(isOpen ? -1 : i)}
                      className={`flex w-full items-start justify-between gap-5 px-5 py-5 text-left text-[17px] leading-snug font-semibold transition-colors sm:px-7 ${
                        isOpen ? 'text-blue-700' : 'text-navy-900 hover:text-blue-700'
                      }`}
                    >
                      {faq.q}
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full transition-[background-color,color,rotate] duration-300 ${
                          isOpen ? 'rotate-45 bg-orange-600 text-white' : 'bg-steel-100 text-navy-900'
                        }`}
                      >
                        <Plus className="size-4" strokeWidth={2.25} />
                      </span>
                    </button>
                  </h3>
                  <m.div
                    id={`${uid}-a${i}`}
                    role="region"
                    aria-labelledby={`${uid}-q${i}`}
                    inert={!isOpen}
                    initial={false}
                    animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }}
                    transition={{ duration: 0.35, ease }}
                    className="overflow-hidden"
                  >
                    <p className="px-5 pb-6 text-[15px] leading-relaxed text-steel-600 sm:px-7 sm:pr-16">{faq.a}</p>
                  </m.div>
                </li>
              )
            })}
          </ul>
        </Reveal>
      </Container>
    </section>
  )
}
