import { Download } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { bearingProducts, solutionSectors } from '../../data/bearings'
import { productCategories } from '../../data/catalogue'
import { company, whatsappLink } from '../../data/company'
import { downloads } from '../../data/downloads'
import { industries } from '../../data/industries'
import { machining } from '../../data/machining'
import { navigation } from '../../data/navigation'
import { nbcTools } from '../../data/nbc'
import { bearingPath, categoryPath, industryPath, routes, sectorPath } from '../../lib/routes'
import { BrandLogo } from '../ui/BrandLogo'
import { Container } from '../ui/Container'
import { ExternalLink } from '../ui/ExternalLink'
import { WhatsAppIcon } from '../ui/WhatsAppButton'

const year = new Date().getFullYear()

export function Footer() {
  return (
    <footer id="site-footer" className="on-dark bg-navy-950 text-steel-300">
      <Container className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.3fr_1.15fr_1.1fr_1fr_1.3fr] lg:gap-10 lg:py-20">
        <div className="sm:col-span-2 lg:col-span-1">
          {/* the full logo already carries the company name and both taglines */}
          <BrandLogo variant="dark" />
          <p className="mt-6 max-w-xs text-sm leading-relaxed">
            Bearings, power transmission and linear motion components, cutting tools and CNC machining for manufacturers
            across India, from {company.location}.
          </p>
          <p className="mt-4 text-sm font-semibold text-white">{company.strapline}</p>
          <p className="mt-1 text-sm text-steel-400">{company.philosophy}</p>
          <nav aria-label="Footer quick links" className="mt-6">
            <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
              {navigation.map((item) => (
                <FooterLink key={item.href} href={item.href}>
                  {item.label}
                </FooterLink>
              ))}
            </ul>
          </nav>
        </div>

        <FooterColumn title="Products & services">
          {productCategories.map((c) => (
            <FooterLink key={c.id} href={categoryPath(c.id)}>
              {c.name}
            </FooterLink>
          ))}
          <FooterLink href={routes.machining}>{machining.name}</FooterLink>
          <li className="pt-3 text-[15px] font-semibold text-white">Bearing solutions</li>
          {solutionSectors.map((s) => (
            <FooterLink key={s.id} href={sectorPath(s.id)}>
              {s.title}
            </FooterLink>
          ))}
          <FooterLink href={routes.technologies}>Specialised bearing technologies</FooterLink>
        </FooterColumn>

        <FooterColumn title="Bearing types" split>
          {bearingProducts.map((b) => (
            <FooterLink key={b.id} href={bearingPath(b.id)}>
              {b.name}
            </FooterLink>
          ))}
          <li className="pt-3 text-[15px] font-semibold text-white">NBC bearing tools</li>
          {nbcTools.map((t) => (
            <FooterLink key={t.id} href={t.href}>
              {t.title}
            </FooterLink>
          ))}
        </FooterColumn>

        <FooterColumn title="Industries" split>
          {industries.map((industry) => (
            <FooterLink key={industry.id} href={industryPath(industry.id)}>
              {industry.name}
            </FooterLink>
          ))}
        </FooterColumn>

        <div>
          <h2 className="text-[15px] font-semibold text-white">Location &amp; contact</h2>
          <div className="mt-4 space-y-4 text-sm leading-relaxed">
            {company.offices.map((office) => (
              <div key={office.title}>
                <p className="font-medium text-white/95">{office.title}</p>
                <address className="mt-1 space-y-0.5 text-steel-400 not-italic">
                  {office.lines.map((line) => (
                    <span key={line} className="block text-[13px]">
                      {line}
                    </span>
                  ))}
                </address>
                <ExternalLink href={office.mapUrl} className="mt-1 text-[13px] text-cyan-400 hover:text-white">
                  Get directions
                </ExternalLink>
              </div>
            ))}
          </div>
          <ul className="mt-5 space-y-2.5 border-t border-white/10 pt-4 text-sm">
            <li>
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-semibold text-[#4ade80] hover:text-white"
              >
                <WhatsAppIcon className="size-4" />
                {company.whatsapp.display}
                <span className="sr-only"> on WhatsApp (opens in a new tab)</span>
              </a>
            </li>
            <li>
              <a href={company.phone.href} className="font-semibold text-white hover:text-cyan-400">
                <span className="sr-only">Call </span>
                {company.phone.display}
              </a>
            </li>
            <li>
              <a href={company.email.href} className="text-steel-300 hover:text-cyan-400">
                {company.email.display}
              </a>
            </li>
            <li className="text-[13px] text-steel-400">
              <span className="block">GSTIN: {company.gst.number}</span>
              <ExternalLink href={company.gst.certificateUrl} className="mt-1 text-cyan-400 hover:text-white">
                GST certificate
              </ExternalLink>
            </li>
            {downloads.map((file) => (
              <li key={file.id} className="text-[13px]">
                <a href={file.href} download={file.fileName} className="inline-flex items-center gap-1.5 text-cyan-400 hover:text-white">
                  <Download aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2} />
                  <span>
                    <span className="sr-only">Download </span>
                    {file.title} (PDF)
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>

      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-3 py-6 text-[13px] text-steel-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {company.name}. All rights reserved.
          </p>
          <p>
            {company.motto} · {company.tagline}
          </p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="self-start hover:text-white sm:self-auto"
          >
            Back to top
          </button>
        </Container>
      </div>
    </footer>
  )
}

/** `split` sets a long list in two columns on phones, where the footer is a single column. */
function FooterColumn({ title, split = false, children }: { title: string; split?: boolean; children: ReactNode }) {
  return (
    <nav aria-label={`Footer ${title.toLowerCase()}`}>
      <h2 className="text-[15px] font-semibold text-white">{title}</h2>
      <ul className={`mt-4 text-sm *:mb-2.5 *:break-inside-avoid ${split ? 'columns-2 gap-x-6 sm:columns-1' : ''}`}>{children}</ul>
    </nav>
  )
}

function FooterLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <li>
      <Link to={href} className="transition-colors hover:text-white">
        {children}
      </Link>
    </li>
  )
}
