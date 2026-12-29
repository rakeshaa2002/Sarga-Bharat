import { m } from 'framer-motion'
import { downloads } from '../../data/downloads'
import { inViewStagger, staggerItem } from '../../lib/motion'
import { Container } from '../ui/Container'
import { DownloadButton } from '../ui/DownloadButton'
import { ExternalLink } from '../ui/ExternalLink'
import { Photo } from '../ui/Photo'
import { Reveal } from '../ui/Reveal'
import { SectionHeading } from '../ui/SectionHeading'

/** The company brochure and the NBC range book, with their covers. */
export function Downloads() {
  return (
    <section id="downloads" aria-labelledby="downloads-title" className="scroll-mt-20 border-b border-steel-200 bg-steel-50 py-20 lg:py-24">
      <Container>
        <Reveal>
          <SectionHeading id="downloads-title" eyebrow="Downloads" title="Brochure and Catalogue" subtitle="Save them for your purchase and maintenance teams." />
        </Reveal>
        <m.ul {...inViewStagger} className="mt-10 grid gap-6 lg:grid-cols-2">
          {downloads.map((file) => (
            <m.li
              key={file.id}
              variants={staggerItem}
              className="group flex gap-5 rounded-xl border border-steel-200 bg-white p-5 shadow-tile transition-[border-color,box-shadow] duration-300 hover:border-blue-600/50 hover:shadow-raised sm:gap-7 sm:p-7"
            >
              <div className="w-24 shrink-0 [perspective:700px] sm:w-40">
                <div
                  style={{ aspectRatio: file.coverRatio }}
                  className="origin-left overflow-hidden rounded-r-md rounded-l-xs border border-steel-200 bg-white shadow-raised transition-transform duration-500 ease-out group-hover:[transform:rotateY(-14deg)]"
                >
                  <Photo name={file.cover} widths={[240, 480]} sizes="(min-width: 640px) 160px, 96px" alt={file.coverAlt} />
                </div>
              </div>
              <div className="flex min-w-0 flex-1 flex-col items-start">
                <p className="text-[13px] leading-snug font-semibold text-orange-700">{file.label}</p>
                <h3 className="mt-1 text-xl leading-tight font-bold text-navy-900 sm:text-2xl">{file.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-steel-600">{file.text}</p>
                <p className="mt-3 text-sm font-semibold text-navy-900">
                  PDF · {file.pages} pages · {file.size}
                </p>
                <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-5">
                  <DownloadButton file={file} />
                  <ExternalLink href={file.href} className="text-[15px] font-semibold text-blue-700 underline-offset-4 hover:underline">
                    View online
                  </ExternalLink>
                </div>
              </div>
            </m.li>
          ))}
        </m.ul>
      </Container>
    </section>
  )
}
