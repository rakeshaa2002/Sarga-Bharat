import { AnimatePresence, m } from 'framer-motion'
import { ArrowRight, Check, ChevronDown, Plus, Search, X } from 'lucide-react'
import { useId, useMemo, useRef, useState, useSyncExternalStore, type Dispatch, type SetStateAction } from 'react'
import { useLocation } from 'react-router'
import { NumberArt } from '../../components/nbc/NumberArt'
import { QuoteList } from '../../components/nbc/QuoteList'
import { ToolHeader } from '../../components/nbc/ToolHeader'
import { CtaBand } from '../../components/sections/CtaBand'
import { Faq } from '../../components/sections/Faq'
import { Container } from '../../components/ui/Container'
import { DownloadButton } from '../../components/ui/DownloadButton'
import { EnquireLink } from '../../components/ui/EnquireLink'
import { Reveal } from '../../components/ui/Reveal'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { rangeBook } from '../../data/downloads'
import { nbcTypes, numberFaqs, type NbcTypeId } from '../../data/nbc'
import { inViewStagger, staggerItem } from '../../lib/motion'
import { allNumbers, describeNumber, findNumbers, numbersByType, seriesOf } from '../../lib/nbc-numbers'

const PAGE = 24
const examples = ['6205', '6305 2RS', '6203 ZZ', 'UCP 205', 'NU 210', '22220', '30205']
const typeName = Object.fromEntries(nbcTypes.map((t) => [t.id, t.name])) as Record<NbcTypeId, string>
const count = (n: number) => n.toLocaleString('en-IN')

export function PartNumbersPage() {
  return (
    <>
      <ToolHeader
        tool="numbers"
        title="NBC Bearing Part Number Finder"
        subtitle={`Search ${count(allNumbers.length)} NBC part numbers: ball, taper, cylindrical and spherical roller, unit, wheel hub and clutch release bearings. Build a list and send it for a quotation.`}
        art={<NumberArt caption="NBC part numbers" />}
      />
      <Finder />
      <NumberList />
      <Faq faqs={numberFaqs} title="Part Numbers: Common Questions" />
      <CtaBand
        interest="NBC Bearings"
        title="Can't Find the Number?"
        text="Send us a photo of the old bearing, or its bore, outside diameter and width. Our Bengaluru team will help identify it."
      />
    </>
  )
}

const isType = (value: string | null): value is NbcTypeId => nbcTypes.some((t) => t.id === value)

const noSubscription = () => () => {}

/**
 * Links from other pages carry the search in the address (?q=6205&type=ball). The pre-rendered page is the same for
 * every address, so React first attaches to it with no search and applies the address straight afterwards.
 */
function useLinkedSearch() {
  const { search } = useLocation()
  const attached = useSyncExternalStore(noSubscription, () => true, () => false)
  return attached ? search : ''
}

function Finder() {
  const linked = useLinkedSearch()
  /** part numbers chosen for the enquiry, with the quantity typed for each */
  const [picked, setPicked] = useState<Record<string, string>>({})
  // a new link starts a new search but keeps the quote list
  return <FinderPanel key={linked} linked={linked} picked={picked} setPicked={setPicked} />
}

interface FinderPanelProps {
  linked: string
  picked: Record<string, string>
  setPicked: Dispatch<SetStateAction<Record<string, string>>>
}

function FinderPanel({ linked, picked, setPicked }: FinderPanelProps) {
  const uid = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState(() => new URLSearchParams(linked).get('q') ?? '')
  const [type, setType] = useState<NbcTypeId | ''>(() => {
    const value = new URLSearchParams(linked).get('type')
    return isType(value) ? value : ''
  })
  const [shown, setShown] = useState(PAGE)

  const idle = !query.trim() && !type
  const { matches, converted } = useMemo(() => findNumbers(query, type || undefined), [query, type])
  const visible = matches.slice(0, shown)
  // nothing in the chosen type: see whether another type has it
  const elsewhere = type && matches.length === 0 ? findNumbers(query).matches.length : 0

  const change = (nextQuery: string, nextType: NbcTypeId | '') => {
    setQuery(nextQuery)
    setType(nextType)
    setShown(PAGE)
  }
  const toggle = (no: string) =>
    setPicked((list) => {
      if (!(no in list)) return { ...list, [no]: '' }
      const { [no]: _removed, ...rest } = list
      return rest
    })

  return (
    <section id="finder" aria-labelledby={`${uid}-title`} className="scroll-mt-20 border-b border-steel-200 bg-steel-50 py-12 lg:py-16">
      <Container>
        <h2 id={`${uid}-title`} className="sr-only">
          Search part numbers
        </h2>
        <form role="search" onSubmit={(e) => e.preventDefault()} className="rounded-xl border border-steel-200 bg-white p-4 shadow-tile sm:p-6">
          <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_290px]">
            <div>
              <label htmlFor={`${uid}-q`} className="block text-sm font-semibold text-navy-900">
                Bearing number, or part of it
              </label>
              <div className="relative mt-2">
                <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-steel-400" />
                <input
                  ref={inputRef}
                  id={`${uid}-q`}
                  type="text"
                  inputMode="search"
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  value={query}
                  onChange={(e) => change(e.target.value, type)}
                  placeholder="e.g. 6205 ZZ C3"
                  className="h-14 w-full rounded border border-steel-300 bg-white pr-12 pl-12 text-lg font-semibold text-navy-900 placeholder:font-normal placeholder:text-steel-400 hover:border-steel-400 focus-visible:border-blue-600 focus-visible:outline-offset-0"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      change('', type)
                      inputRef.current?.focus()
                    }}
                    aria-label="Clear the search"
                    className="absolute top-1/2 right-2 grid size-10 -translate-y-1/2 place-items-center rounded text-steel-600 hover:bg-steel-100 hover:text-navy-900"
                  >
                    <X aria-hidden="true" className="size-5" />
                  </button>
                )}
              </div>
            </div>
            <div>
              <label htmlFor={`${uid}-type`} className="block text-sm font-semibold text-navy-900">
                Bearing type
              </label>
              <div className="relative mt-2">
                <select
                  id={`${uid}-type`}
                  value={type}
                  onChange={(e) => change(query, e.target.value as NbcTypeId | '')}
                  className="h-14 w-full cursor-pointer appearance-none rounded border border-steel-300 bg-white pr-10 pl-4 text-[15px] font-medium text-navy-900 hover:border-steel-400 focus-visible:border-blue-600 focus-visible:outline-offset-0"
                >
                  <option value="">All types ({count(allNumbers.length)})</option>
                  {nbcTypes.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({count(numbersByType[t.id].length)})
                    </option>
                  ))}
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3.5 size-5 -translate-y-1/2 text-steel-600" />
              </div>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <span className="mr-1 font-semibold text-steel-600">Try</span>
            {examples.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => change(example, '')}
                className="rounded-full border border-steel-300 bg-white px-3 py-1 font-semibold text-blue-700 transition-colors hover:border-blue-700 hover:bg-blue-50"
              >
                {example}
              </button>
            ))}
          </div>
        </form>

        <div className="mt-8 items-start gap-8 lg:grid lg:grid-cols-[minmax(0,1fr)_320px]">
          <div>
            {idle ? (
              <TypeCards onChoose={(id) => change('', id)} />
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
                  <p role="status" className="text-[15px] text-steel-600">
                    <span className="font-bold text-navy-900">{count(matches.length)}</span> {matches.length === 1 ? 'number' : 'numbers'}
                    {query.trim() && (
                      <>
                        {' '}
                        for “<span className="font-semibold text-navy-900">{query.trim()}</span>”
                      </>
                    )}
                    {type && <> in {typeName[type].toLowerCase()}</>}
                  </p>
                  <button type="button" onClick={() => change('', '')} className="text-sm font-semibold text-blue-700 underline-offset-4 hover:underline">
                    Browse all types
                  </button>
                </div>
                {converted && matches.length > 0 && (
                  <p className="mt-3 rounded border-l-4 border-cyan-400 bg-white px-4 py-3 text-sm text-steel-600">
                    NBC writes {converted.from} as <strong className="text-navy-900">{converted.to.join(' or ')}</strong>, so those are included.
                  </p>
                )}
                {matches.length === 0 ? (
                  <div className="mt-4 rounded-lg border border-steel-200 bg-white p-6">
                    <p className="font-bold text-navy-900">No NBC number in {type ? typeName[type].toLowerCase() : 'this list'} contains “{query.trim()}”.</p>
                    <p className="mt-2 text-[15px] text-steel-600">
                      {elsewhere > 0
                        ? 'It is listed under another bearing type.'
                        : 'Try fewer characters, such as only the digits. It may also be another maker’s number that we can cross-check for you.'}
                    </p>
                    {elsewhere > 0 && (
                      <button type="button" onClick={() => change(query, '')} className="mt-4 inline-flex h-11 items-center gap-2 rounded bg-blue-700 px-5 text-[15px] font-semibold text-white transition-colors hover:bg-navy-900">
                        Show {count(elsewhere)} in all types
                        <ArrowRight aria-hidden="true" className="size-4" />
                      </button>
                    )}
                    <p className="mt-4">
                      <EnquireLink interest="NBC Bearings" note={`Please check this bearing number: ${query.trim()}`} label={`Ask us about ${query.trim()}`}>
                        Ask us about this number
                      </EnquireLink>
                    </p>
                  </div>
                ) : (
                  <>
                    <ul key={`${query}|${type}`} className="fade-in mt-4 divide-y divide-steel-200 overflow-hidden rounded-lg border border-steel-200 bg-white">
                      {visible.map((item) => {
                        const chosen = item.no in picked
                        const about = describeNumber(item.no)
                        return (
                          <li key={`${item.type}-${item.no}`} className={`flex items-center gap-4 px-4 py-3 transition-colors sm:px-5 ${chosen ? 'bg-blue-50/70' : 'hover:bg-steel-50'}`}>
                            <div className="min-w-0 flex-1 sm:grid sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] sm:items-center sm:gap-5">
                              <p className="text-[17px] leading-snug font-bold break-words text-navy-900 [font-stretch:92%]">{item.no}</p>
                              <p className="mt-0.5 text-sm leading-snug text-steel-600 sm:mt-0">
                                <span className="font-medium text-navy-900">{typeName[item.type]}</span>
                                {item.caseQty ? <span className="sm:hidden"> · {item.caseQty} per case</span> : null}
                                {about && <span className="block text-[13px]">{about}</span>}
                              </p>
                            </div>
                            <p className="hidden w-20 shrink-0 text-right text-sm leading-tight text-steel-600 sm:block">
                              {item.caseQty ? (
                                <>
                                  <span className="block text-base font-bold text-navy-900 tabular-nums">{item.caseQty}</span>
                                  per case
                                </>
                              ) : null}
                            </p>
                            <button
                              type="button"
                              aria-pressed={chosen}
                              aria-label={chosen ? `Remove ${item.no} from the quote list` : `Add ${item.no} to the quote list`}
                              onClick={() => toggle(item.no)}
                              className={`inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded border px-3 text-sm font-semibold transition-colors sm:w-24 ${
                                chosen ? 'border-blue-700 bg-blue-700 text-white hover:bg-navy-900' : 'border-steel-300 bg-white text-navy-900 hover:border-blue-700 hover:text-blue-700'
                              }`}
                            >
                              {chosen ? <Check aria-hidden="true" className="size-4" strokeWidth={2.5} /> : <Plus aria-hidden="true" className="size-4" strokeWidth={2.5} />}
                              {chosen ? 'Added' : 'Add'}
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                    {shown < matches.length && (
                      <button
                        type="button"
                        onClick={() => setShown((n) => n + PAGE * 2)}
                        className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded border border-steel-300 bg-white font-semibold text-navy-900 transition-colors hover:border-navy-900"
                      >
                        Show more ({count(matches.length - shown)} left)
                        <ChevronDown aria-hidden="true" className="size-4" />
                      </button>
                    )}
                  </>
                )}
              </>
            )}
            <p className="mt-5 text-sm leading-relaxed text-steel-600">
              Numbers and case quantities are from NBC’s Product Range Book, February 2023. This is NBC’s range, not a stock list: availability and price are confirmed
              on enquiry. Bore sizes are worked out from the standard numbering, so check them before ordering.
            </p>
          </div>

          <QuoteList picked={picked} onQuantity={(no, qty) => setPicked((list) => ({ ...list, [no]: qty }))} onRemove={toggle} onClear={() => setPicked({})} />
        </div>
      </Container>
    </section>
  )
}

/** What the finder shows before anything is typed: the sixteen groups, each opening its own list. */
function TypeCards({ onChoose }: { onChoose: (id: NbcTypeId) => void }) {
  return (
    <>
      <h3 className="text-xl font-bold text-navy-900">Or start with a bearing type</h3>
      <m.ul {...inViewStagger} className="mt-4 grid gap-3 sm:grid-cols-2">
        {nbcTypes.map((t) => (
          <m.li key={t.id} variants={staggerItem}>
            <button
              type="button"
              onClick={() => onChoose(t.id)}
              className="group flex h-full w-full items-start justify-between gap-4 rounded-lg border border-steel-200 bg-white p-4 text-left transition-[border-color,box-shadow] duration-300 hover:border-blue-600/50 hover:shadow-raised sm:p-5"
            >
              <span>
                <span className="block text-base leading-snug font-bold text-navy-900 group-hover:text-blue-700">{t.name}</span>
                <span className="mt-1 block text-sm leading-snug text-steel-600">{t.text}</span>
              </span>
              <span className="shrink-0 text-right">
                <span className="block text-lg leading-none font-bold text-blue-700 tabular-nums">{count(numbersByType[t.id].length)}</span>
                <ArrowRight aria-hidden="true" className="mt-2.5 ml-auto size-4 text-steel-400 transition-[color,translate] duration-300 group-hover:translate-x-1 group-hover:text-orange-600" />
              </span>
            </button>
          </m.li>
        ))}
      </m.ul>
    </>
  )
}

/** Every part number as plain text by series, for reading, printing and search engines. */
function NumberList() {
  const [open, setOpen] = useState<NbcTypeId | ''>('')
  return (
    <section aria-labelledby="number-list-title" className="border-b border-steel-200 bg-white py-16 lg:py-24">
      <Container>
        <Reveal>
          <SectionHeading
            id="number-list-title"
            eyebrow="The full range"
            title="NBC Bearing Number List"
            subtitle="Every number in the range by type and series. Open a type to read or print it."
            aside={<DownloadButton file={rangeBook} label="Download Range Book" size="lg" variant="secondary" />}
          />
        </Reveal>
        <ul className="mt-10 divide-y divide-steel-200 rounded-lg border border-steel-200">
          {nbcTypes.map((t) => {
            const isOpen = open === t.id
            return (
              <li key={t.id}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`list-${t.id}`}
                    onClick={() => setOpen(isOpen ? '' : t.id)}
                    className={`flex w-full items-center justify-between gap-5 px-5 py-4 text-left transition-colors sm:px-7 ${isOpen ? 'text-blue-700' : 'text-navy-900 hover:text-blue-700'}`}
                  >
                    <span className="text-[17px] leading-snug font-semibold">NBC {t.name.toLowerCase()}</span>
                    <span className="flex shrink-0 items-center gap-4 text-sm text-steel-600">
                      <span className="tabular-nums">{count(numbersByType[t.id].length)}</span>
                      <ChevronDown aria-hidden="true" className={`size-5 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                    </span>
                  </button>
                </h3>
                {/* closed lists are hidden, not left out, so the numbers are in the pre-rendered page */}
                <div id={`list-${t.id}`} hidden={!isOpen} className="border-t border-steel-100 bg-steel-50 px-5 py-6 sm:px-7">
                  <dl className="space-y-5">
                    {seriesOf(t.id).map((series) => (
                      <div key={series.name} className="gap-6 sm:grid sm:grid-cols-[130px_minmax(0,1fr)]">
                        <dt className="text-sm font-bold text-navy-900">{series.name}</dt>
                        <dd className="mt-1 text-sm leading-relaxed text-steel-600 sm:mt-0">{series.numbers.map((n) => n.no).join(', ')}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </li>
            )
          })}
        </ul>
        <AnimatePresence>
          {open && (
            <m.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-4 text-sm text-steel-600">
              To ask for a price, find the number in the <a href="#finder" className="font-semibold text-blue-700 underline-offset-4 hover:underline">finder above</a> and add it to your quote list.
            </m.p>
          )}
        </AnimatePresence>
      </Container>
    </section>
  )
}
