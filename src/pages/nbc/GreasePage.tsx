import { m } from 'framer-motion'
import { Check, Flame, PackageCheck, Sparkles } from 'lucide-react'
import { ToolHeader } from '../../components/nbc/ToolHeader'
import { CtaBand } from '../../components/sections/CtaBand'
import { Faq } from '../../components/sections/Faq'
import { ArtFrame } from '../../components/ui/ArtPanel'
import { ButtonLink } from '../../components/ui/Button'
import { Container } from '../../components/ui/Container'
import { Reveal } from '../../components/ui/Reveal'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { useEnquiry } from '../../context/enquiry-context'
import { GREASE_INTEREST, greaseFaqs } from '../../data/nbc'
import { greaseHandling, greases, type Grease } from '../../data/nbc-grease'
import { ease, inViewStagger, staggerItem } from '../../lib/motion'
import { routes } from '../../lib/routes'

const handlingIcons = [PackageCheck, Flame, Sparkles]

export function GreasePage() {
  return (
    <>
      <ToolHeader
        tool="grease"
        title="NBC Bearing Grease: AP3 & Gel"
        subtitle="Lithium base and gel greases from NBC for ball and roller bearings, in packs from 100 g for the workshop to 180 kg for the plant."
        art={<GreaseArt />}
      />

      <section aria-label="NBC greases" className="border-b border-steel-200 bg-steel-50 py-14 lg:py-20">
        <Container className="grid items-start gap-8 lg:grid-cols-2">
          {greases.map((g, i) => (
            <Reveal key={g.id} delay={i * 0.1}>
              <GreaseCard grease={g} />
            </Reveal>
          ))}
        </Container>
      </section>

      <section aria-labelledby="handling-title" className="border-b border-steel-200 bg-white py-16 lg:py-24">
        <Container>
          <Reveal>
            <SectionHeading id="handling-title" eyebrow="Storage and use" title="Handling Bearing Grease" subtitle="NBC’s advice for storing grease and changing from one to another." />
          </Reveal>
          <m.ul {...inViewStagger} className="mt-10 grid gap-5 md:grid-cols-3">
            {greaseHandling.map((step, i) => {
              const Icon = handlingIcons[i]
              return (
                <m.li key={step.title} variants={staggerItem} className="rounded-lg border border-steel-200 bg-steel-50 p-6">
                  <Icon aria-hidden="true" className="size-7 text-blue-700" strokeWidth={1.6} />
                  <h3 className="mt-4 text-lg leading-snug font-bold text-navy-900">{step.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-steel-600">{step.text}</p>
                </m.li>
              )
            })}
          </m.ul>
        </Container>
      </section>

      <Faq faqs={greaseFaqs} title="Bearing Grease: Common Questions" tone="tint" />
      <CtaBand interest={GREASE_INTEREST} title="Order Grease with Your Bearings" text="Tell us the grease, pack size and number of packs, along with any bearings you need, and we will quote for them together." />
    </>
  )
}

function GreaseCard({ grease }: { grease: Grease }) {
  const { requestInterest } = useEnquiry()
  return (
    <article aria-labelledby={`grease-${grease.id}`} className="overflow-hidden rounded-xl border border-steel-200 bg-white shadow-tile">
      <div className="on-dark bg-navy-900 px-6 py-6 text-white sm:px-8">
        <p className="text-sm font-semibold text-cyan-400">{grease.base}</p>
        <h2 id={`grease-${grease.id}`} className="mt-1 text-2xl font-bold sm:text-[1.75rem]">
          {grease.name}
        </h2>
        <p className="mt-2 text-[15px] leading-relaxed text-steel-300">{grease.text}</p>
      </div>
      <div className="px-6 py-6 sm:px-8">
        <ul className="space-y-2.5 text-[15px] leading-snug text-steel-600">
          {grease.points.map((point) => (
            <li key={point} className="flex gap-2.5">
              <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-blue-700" strokeWidth={2.5} />
              {point}
            </li>
          ))}
        </ul>
        <table className="mt-7 w-full text-[15px]">
          <caption className="pb-2 text-left text-base font-bold text-navy-900">Pack sizes</caption>
          <thead>
            <tr className="border-y border-steel-200 bg-steel-50 text-left text-[13px] text-navy-900">
              <th scope="col" className="px-3 py-2 font-semibold">
                Pack
              </th>
              <th scope="col" className="px-3 py-2 text-right font-semibold">
                Packs per box
              </th>
              <th scope="col" className="hidden px-3 py-2 text-right font-semibold sm:table-cell">
                Grease per box
              </th>
            </tr>
          </thead>
          <tbody>
            {grease.packs.map((pack) => (
              <tr key={pack.label} className="border-b border-steel-100 transition-colors hover:bg-blue-50/60">
                <th scope="row" className="px-3 py-2 text-left font-semibold text-navy-900">
                  {pack.label}
                </th>
                <td className="px-3 py-2 text-right text-steel-600 tabular-nums">{pack.box}</td>
                <td className="hidden px-3 py-2 text-right text-steel-600 tabular-nums sm:table-cell">{Math.round(pack.kg * pack.box * 10) / 10} kg</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-6">
          <ButtonLink to={routes.contact} onClick={() => requestInterest(GREASE_INTEREST, `Please quote for ${grease.name}. Pack size and quantity: `)}>
            Enquire about {grease.name.replace('NBC ', '')}
          </ButtonLink>
        </div>
      </div>
    </article>
  )
}

// pack heights in the drawing grow with the cube root of the weight, as similar tubs do
const drawn = [0.1, 0.5, 1, 5, 20, 180].reduce<{ kg: number; h: number; w: number; left: number }[]>((packs, kg) => {
  const last = packs.at(-1)
  const h = 26 + Math.cbrt(kg) * 22
  return [...packs, { kg, h, w: h * 0.62, left: last ? last.left + last.w + 10 : 6 }]
}, [])

/** Line drawing of the pack sizes, from 100 g to 180 kg. */
function GreaseArt() {
  return (
    <ArtFrame caption="Pack sizes, 100 g to 180 kg">
      <svg viewBox="0 0 340 196" className="h-auto w-full" role="img" aria-label="Grease packs in rising sizes, from 100 grams to 180 kilograms">
        <line x1={0} x2={340} y1={172} y2={172} stroke="var(--color-cyan-400)" strokeOpacity={0.5} />
        {drawn.map(({ kg, h, w, left }, i) => {
          const top = 172 - h
          return (
            <m.g key={kg} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.25 + i * 0.1, ease }}>
              <rect x={left} y={top} width={w} height={h} rx={3} fill="rgb(45 184 234 / 0.1)" stroke="var(--color-cyan-400)" strokeWidth={1.4} />
              <rect x={left - 2} y={top - 5} width={w + 4} height={8} rx={2} fill="var(--color-navy-800)" stroke="var(--color-cyan-400)" strokeWidth={1.4} />
              <rect x={left} y={top + h * 0.34} width={w} height={h * 0.32} fill="var(--color-orange-500)" fillOpacity={0.85} />
              <text x={left + w / 2} y={189} textAnchor="middle" className="fill-steel-300 text-[10.5px] font-semibold">
                {kg < 1 ? `${kg * 1000} g` : `${kg} kg`}
              </text>
            </m.g>
          )
        })}
      </svg>
    </ArtFrame>
  )
}
