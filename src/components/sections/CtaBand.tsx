import { useEnquiry } from '../../context/enquiry-context'
import { company, promises, whatsappLink } from '../../data/company'
import { routes } from '../../lib/routes'
import { ButtonLink } from '../ui/Button'
import { Container } from '../ui/Container'
import { Reveal } from '../ui/Reveal'
import { WhatsAppIcon } from '../ui/WhatsAppButton'

interface CtaBandProps {
  title?: string
  text?: string
  /** product or service to pre-select in the enquiry form */
  interest?: string
}

/** Closing call to action used at the foot of most pages; the default heading is the brochure's closing line. */
export function CtaBand({
  title = "Let's Build Something Great Together",
  text = `Share the product, size, part number or drawing and our ${company.location} team will help with your requirement, anywhere in India.`,
  interest,
}: CtaBandProps) {
  const { requestInterest } = useEnquiry()
  return (
    <section aria-labelledby="cta-title" className="on-dark relative overflow-hidden bg-navy-900 py-16 text-white lg:py-20">
      <div aria-hidden="true" className="blueprint-grid pointer-events-none absolute inset-0 opacity-60" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-56 left-1/3 size-[620px] rounded-full bg-[radial-gradient(closest-side,rgb(45_184_234/0.14),transparent)]"
      />
      <Container className="relative">
        <Reveal className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow">{company.promise}</p>
            <h2 id="cta-title" className="mt-4 text-[1.9rem] leading-tight font-bold [font-stretch:85%] sm:text-[2.4rem]">
              {title}
            </h2>
            <p className="mt-3 text-lg leading-relaxed text-steel-300">{text}</p>
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-steel-200">
              {promises.map((promise) => (
                <li key={promise} className="flex items-center gap-2">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-orange-500" />
                  {promise}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
            <ButtonLink to={routes.contact} size="lg" onClick={interest ? () => requestInterest(interest) : undefined}>
              Request a Quote
            </ButtonLink>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-13 items-center justify-center gap-2 rounded bg-[#15803d] px-7 font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#166534]"
            >
              <WhatsAppIcon className="size-5" />
              WhatsApp {company.whatsapp.display}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
