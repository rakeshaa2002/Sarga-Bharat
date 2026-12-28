import { m } from 'framer-motion'
import { CircleDot, Cog, Disc3, Info, Search, X } from 'lucide-react'
import { useId, useMemo, useState } from 'react'
import { ToolHeader } from '../../components/nbc/ToolHeader'
import { CtaBand } from '../../components/sections/CtaBand'
import { Faq } from '../../components/sections/Faq'
import { ArtPanel } from '../../components/ui/ArtPanel'
import { Container } from '../../components/ui/Container'
import { EnquireLink } from '../../components/ui/EnquireLink'
import { vehicleFaqs } from '../../data/nbc'
import { fitmentParts, fitments, vehicleKinds, type Fitment, type FitmentPart, type VehicleKind } from '../../data/nbc-fitments'

const partIcon = { wheel: CircleDot, drive: Cog, clutch: Disc3 }
const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '')

const matches = (f: Fitment, words: string[]) => {
  // spaces and dashes are ignored, so "wagonr", "wagon r" and "Wagon-R" all find the Wagon R
  const text = squash(`${f.maker} ${f.model} ${f.no} ${f.use}`)
  return words.every((w) => text.includes(w))
}

export function VehiclePage() {
  const uid = useId()
  const [kind, setKind] = useState<VehicleKind | 'all'>('all')
  const [part, setPart] = useState<FitmentPart | 'all'>('all')
  const [query, setQuery] = useState('')

  const found = useMemo(() => {
    const words = query.split(/\s+/).map(squash).filter(Boolean)
    return fitments.filter((f) => (part === 'all' || f.part === part) && matches(f, words))
  }, [part, query])
  const shown = kind === 'all' ? found : found.filter((f) => f.kind === kind)

  // vehicle kind → maker → rows, in the order of the data file
  const sections = vehicleKinds
    .map((k) => {
      const makers = new Map<string, Fitment[]>()
      for (const f of shown) if (f.kind === k.id) makers.set(f.maker, [...(makers.get(f.maker) ?? []), f])
      return { ...k, makers: [...makers] }
    })
    .filter((k) => k.makers.length > 0)

  return (
    <>
      <ToolHeader
        tool="vehicles"
        title="NBC Bearings by Vehicle"
        subtitle="Wheel, engine, gearbox and clutch release bearings for two-wheelers, cars, utility vehicles, trucks and tractors sold in India."
        art={<ArtPanel kind="bearing" caption="Automotive bearings" />}
      />

      <section aria-labelledby={`${uid}-title`} className="border-b border-steel-200 bg-steel-50 py-12 lg:py-16">
        <Container>
          <h2 id={`${uid}-title`} className="sr-only">
            Find a bearing by vehicle
          </h2>
          <form role="search" onSubmit={(e) => e.preventDefault()} className="rounded-xl border border-steel-200 bg-white p-4 shadow-tile sm:p-6">
            <label htmlFor={`${uid}-q`} className="block text-sm font-semibold text-navy-900">
              Vehicle, maker or bearing number
            </label>
            <div className="relative mt-2">
              <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-steel-400" />
              <input
                id={`${uid}-q`}
                type="text"
                autoComplete="off"
                spellCheck={false}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. Swift, Activa, Bolero, AU1118"
                className="h-14 w-full rounded border border-steel-300 bg-white pr-12 pl-12 text-lg font-semibold text-navy-900 placeholder:font-normal placeholder:text-steel-400 hover:border-steel-400 focus-visible:border-blue-600 focus-visible:outline-offset-0"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear the search"
                  className="absolute top-1/2 right-2 grid size-10 -translate-y-1/2 place-items-center rounded text-steel-600 hover:bg-steel-100 hover:text-navy-900"
                >
                  <X aria-hidden="true" className="size-5" />
                </button>
              )}
            </div>
            <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-8">
              <FilterChips
                label="Vehicle"
                group="vehicle"
                value={kind}
                onChange={setKind}
                options={[
                  { id: 'all', name: 'All', count: found.length },
                  ...vehicleKinds.map((k) => ({ ...k, count: found.filter((f) => f.kind === k.id).length })),
                ]}
              />
              <FilterChips label="Position" group="part" value={part} onChange={setPart} options={[{ id: 'all', name: 'All' }, ...fitmentParts]} />
            </div>
          </form>

          <p className="mt-6 flex items-start gap-3 rounded border-l-4 border-orange-500 bg-white px-4 py-3 text-sm leading-relaxed text-steel-600">
            <Info aria-hidden="true" className="mt-0.5 size-[18px] shrink-0 text-orange-600" />
            <span>
              From NBC’s Product Range Book, February 2023. Fitment can vary with model year, brakes and variant, so compare the number with the old bearing before you order.
              Vehicle names belong to their makers and are used only to show fitment.
            </span>
          </p>

          <p role="status" className="mt-6 text-[15px] text-steel-600">
            <span className="font-bold text-navy-900">{shown.length}</span> {shown.length === 1 ? 'fitment' : 'fitments'}
          </p>

          {sections.length === 0 && (
            <div className="mt-4 rounded-lg border border-steel-200 bg-white p-6">
              <p className="font-bold text-navy-900">No fitment listed{query.trim() ? ` for “${query.trim()}”` : ' for this choice'}.</p>
              <p className="mt-2 text-[15px] text-steel-600">Send us the vehicle, year and position, or a photo of the old bearing, and we will look for the right number.</p>
              <p className="mt-4">
                <EnquireLink interest="NBC Bearings" note={`Bearing needed for: ${query.trim()}`} label="Ask us about this vehicle">
                  Ask us about this vehicle
                </EnquireLink>
              </p>
            </div>
          )}

          <div className="mt-6 space-y-14">
            {sections.map((section) => (
              <section key={section.id} aria-labelledby={`${uid}-${section.id}`}>
                <h3 id={`${uid}-${section.id}`} className="flex items-center gap-3 text-2xl font-bold text-navy-900">
                  <span aria-hidden="true" className="h-6 w-2 -skew-x-[24deg] rounded-[1px] bg-orange-500" />
                  {section.name}
                </h3>
                <div className="mt-5 space-y-5">
                  {section.makers.map(([maker, rows]) => (
                    <div key={maker} className="overflow-clip rounded-lg border border-steel-200 bg-white lg:grid lg:grid-cols-[210px_minmax(0,1fr)]">
                      <h4 className="border-b border-steel-200 bg-navy-900 px-5 py-3 text-base font-bold text-white lg:border-b-0 lg:px-6 lg:py-4">
                        <span className="block lg:sticky lg:top-28">{maker}</span>
                      </h4>
                      <ul className="divide-y divide-steel-200">
                        {rows.map((f) => (
                          <FitmentRow key={`${f.no}-${f.model}-${f.use}`} fitment={f} />
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </Container>
      </section>

      <Faq faqs={vehicleFaqs} title="Vehicle Bearings: Common Questions" />
      <CtaBand
        interest="NBC Bearings"
        title="Need a Bearing for Your Vehicle?"
        text="Send us the vehicle, model year and position, or a photo of the old bearing and its number. Workshops, fleets and spares dealers anywhere in India are welcome to enquire."
      />
    </>
  )
}

function FitmentRow({ fitment: f }: { fitment: Fitment }) {
  const Icon = partIcon[f.part]
  return (
    <li className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-5 py-3.5 transition-colors hover:bg-blue-50/60 md:grid-cols-[minmax(0,4fr)_minmax(0,6fr)_minmax(0,5fr)_auto] md:gap-x-6">
      <p className="text-[17px] leading-snug font-bold break-words text-navy-900 [font-stretch:92%]">{f.no}</p>
      <p className="col-span-2 row-start-2 text-[15px] leading-snug text-ink md:col-span-1 md:row-start-auto">{f.model}</p>
      <p className="col-span-2 row-start-3 flex items-start gap-2 text-sm leading-snug text-steel-600 md:col-span-1 md:row-start-auto">
        <Icon aria-hidden="true" className="mt-px size-4 shrink-0 text-blue-700" strokeWidth={1.9} />
        <span>
          {f.use}
          {f.qty && f.qty > 1 ? <span className="whitespace-nowrap"> · {f.qty} nos</span> : null}
        </span>
      </p>
      <EnquireLink
        interest="NBC Bearings"
        note={`Please quote for NBC ${f.no}, for ${f.maker} ${f.model} (${f.use.toLowerCase()}).`}
        label={`Enquire about ${f.no} for ${f.maker} ${f.model}`}
        className="col-start-2 row-start-1 text-sm md:col-start-auto md:row-start-auto"
      >
        Enquire
      </EnquireLink>
    </li>
  )
}

function FilterChips<T extends string>({
  label,
  group,
  value,
  onChange,
  options,
}: {
  label: string
  /** keeps the sliding pill of each group separate */
  group: string
  value: T
  onChange: (value: T) => void
  options: { id: T; name: string; count?: number }[]
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-1.5">
      <span className="mr-1 w-full text-sm font-semibold text-steel-600 sm:w-auto">{label}</span>
      {options.map((o) => {
        const selected = value === o.id
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(o.id)}
            className={`relative rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors ${
              selected ? 'border-navy-900 text-white' : 'border-steel-300 bg-white text-navy-900 hover:border-blue-700 hover:text-blue-700'
            }`}
          >
            {selected && (
              <m.span layoutId={`fitment-${group}`} aria-hidden="true" className="absolute -inset-px rounded-full bg-navy-900" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
            )}
            <span className="relative">
              {o.name}
              {o.count !== undefined && <span className={`ml-1.5 tabular-nums ${selected ? 'text-steel-300' : 'text-steel-600'}`}>{o.count}</span>}
            </span>
          </button>
        )
      })}
    </div>
  )
}
