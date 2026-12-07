import { FileText } from 'lucide-react'
import { company } from '../../data/company'
import { Container } from '../ui/Container'
import { ExternalLink } from '../ui/ExternalLink'
import { Reveal } from '../ui/Reveal'
import { SectionHeading } from '../ui/SectionHeading'

const { gst } = company

const details: [term: string, value: string][] = [
  ['GSTIN', gst.number],
  ['Trade name', gst.tradeName],
  ['Legal name', gst.legalName],
  ['Constitution of business', gst.constitution],
  ['Type of registration', gst.type],
  ['Registered on', gst.issued],
  ['Principal place of business', company.offices[0].lines.join(', ')],
]

/** Details from the GST registration certificate, with the certificate itself. */
export function GstRegistration() {
  return (
    <section id="gst" aria-labelledby="gst-title" className="bg-white py-16 lg:py-20">
      <Container>
        <Reveal>
          <SectionHeading id="gst-title" title="GST Registration" subtitle="Our registration details for purchase orders and invoices." />
        </Reveal>
        <Reveal delay={0.1}>
          <dl className="mt-8 grid gap-px overflow-hidden rounded-lg border border-steel-200 bg-steel-200 sm:grid-cols-2 lg:grid-cols-3">
            {details.map(([term, value], i) => (
              <div key={term} className={`bg-white p-5 sm:p-6 ${i === details.length - 1 ? 'sm:col-span-2 lg:col-span-3' : ''}`}>
                <dt className="text-sm text-steel-600">{term}</dt>
                <dd className="mt-1 font-semibold break-words text-navy-900">{value}</dd>
              </div>
            ))}
          </dl>
          <ExternalLink
            href={gst.certificateUrl}
            bare
            className="mt-6 min-h-12 gap-2 rounded border border-navy-900/25 px-5 font-semibold text-navy-900 transition-colors hover:border-navy-900 hover:bg-steel-50"
          >
            <FileText aria-hidden="true" className="size-5" strokeWidth={1.75} />
            View GST certificate (PDF)
          </ExternalLink>
        </Reveal>
      </Container>
    </section>
  )
}
