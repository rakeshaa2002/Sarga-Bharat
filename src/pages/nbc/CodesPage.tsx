import { m } from 'framer-motion'
import { ArrowRight, Search } from 'lucide-react'
import { useId, useState } from 'react'
import { Link } from 'react-router'
import { NumberArt } from '../../components/nbc/NumberArt'
import { ToolHeader } from '../../components/nbc/ToolHeader'
import { CtaBand } from '../../components/sections/CtaBand'
import { Faq } from '../../components/sections/Faq'
import { Container } from '../../components/ui/Container'
import { Reveal } from '../../components/ui/Reveal'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { codeFaqs, finderPath } from '../../data/nbc'
import { cageCodes, designCodes, prefixCodes, suffixCodes, type Code } from '../../data/nbc-codes'
import { ease } from '../../lib/motion'
import { decodeNumber } from '../../lib/nbc-numbers'

const examples = ['6205ZZ C3', '6305LLU', 'NU210E', '22220 CC W33', 'UCP205-16', 'AST6204C3']

const tables: { id: string; title: string; text: string; codes: Code[] }[] = [
  { id: 'suffix', title: 'Suffixes', text: 'After the basic number: seals, shields, clearance and special features.', codes: suffixCodes },
  { id: 'prefix', title: 'Prefixes', text: 'Before the basic number: series, heat treatment and unit type.', codes: prefixCodes },
  { id: 'design', title: 'Cylindrical roller and plain types', text: 'Letters that name the design of the rings.', codes: designCodes },
  { id: 'cage', title: 'Cages', text: 'What the cage that spaces the balls or rollers is made of.', codes: cageCodes },
]

export function CodesPage() {
  return (
    <>
      <ToolHeader
        tool="codes"
        title="NBC Bearing Number Codes: Prefix & Suffix Decoder"
        subtitle="Type a bearing number to see what each part means, or look up a single code such as ZZ, C3, LLU or W33."
        art={<NumberArt caption="Bearing number" />}
      />
      <Decoder />
      <CodeTables />
      <Faq faqs={codeFaqs} title="Bearing Codes: Common Questions" tone="tint" />
      <CtaBand interest="NBC Bearings" title="Not Sure Which Suffix You Need?" text="Tell us the speed, temperature and surroundings, and our technical team will help you choose the seal, clearance and cage." />
    </>
  )
}

function Decoder() {
  const uid = useId()
  const [value, setValue] = useState(examples[0])
  const { basic, segments } = decodeNumber(value)

  return (
    <section aria-labelledby={`${uid}-title`} className="border-b border-steel-200 bg-steel-50 py-14 lg:py-20">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-14">
          <div>
            <h2 id={`${uid}-title`} className="text-[1.75rem] leading-tight font-bold text-navy-900 sm:text-[2rem]">
              Read a Bearing Number
            </h2>
            <label htmlFor={`${uid}-n`} className="mt-5 block text-sm font-semibold text-navy-900">
              Bearing number
            </label>
            <input
              id={`${uid}-n`}
              type="text"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={40}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="mt-2 h-14 w-full rounded border border-steel-300 bg-white px-4 text-xl font-bold text-navy-900 hover:border-steel-400 focus-visible:border-blue-600 focus-visible:outline-offset-0"
            />
            <div className="mt-4 flex flex-wrap gap-2 text-sm">
              {examples.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => setValue(example)}
                  className="rounded-full border border-steel-300 bg-white px-3 py-1 font-semibold text-blue-700 transition-colors hover:border-blue-700 hover:bg-blue-50"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>

          <div aria-live="polite" className="on-dark relative overflow-hidden rounded-xl bg-navy-900 p-6 text-white sm:p-8">
            <div aria-hidden="true" className="blueprint-grid pointer-events-none absolute inset-0 opacity-60" />
            {segments.length === 0 ? (
              <p className="relative text-steel-300">Type a number to see its parts.</p>
            ) : (
              <div className="relative">
                <ol className="flex flex-wrap gap-3">
                  {segments.map((s, i) => (
                    <m.li
                      key={`${value}-${i}`}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: i * 0.08, ease }}
                      className={`max-w-full min-w-[9.5rem] flex-1 basis-[9.5rem] rounded-lg border-t-[3px] bg-white/[0.07] p-4 ${s.known ? (s.text === basic?.text ? 'border-orange-500' : 'border-cyan-400') : 'border-steel-400'}`}
                    >
                      <span className="block text-2xl leading-tight font-bold break-words [font-stretch:85%]">{s.text}</span>
                      <span className="mt-2 block text-sm leading-snug text-steel-300">{s.meaning}</span>
                    </m.li>
                  ))}
                </ol>
                <Link
                  to={finderPath({ q: value })}
                  className="group mt-6 inline-flex items-center gap-2 font-semibold text-cyan-400 transition-colors hover:text-white"
                >
                  Look up {value.trim().toUpperCase()} in the NBC range
                  <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  )
}

function CodeTables() {
  const uid = useId()
  const [filter, setFilter] = useState('')
  const word = filter.trim().toLowerCase()
  const visible = tables
    .map((t) => ({ ...t, codes: t.codes.filter((c) => !word || c.code.toLowerCase().startsWith(word) || (word.length > 2 && c.meaning.toLowerCase().includes(word))) }))
    .filter((t) => t.codes.length > 0)

  return (
    <section aria-labelledby={`${uid}-title`} className="border-b border-steel-200 bg-white py-16 lg:py-24">
      <Container>
        <Reveal>
          <SectionHeading
            id={`${uid}-title`}
            eyebrow="Code list"
            title="NBC Prefixes and Suffixes"
            subtitle="From NBC’s Product Range Book, February 2023."
            aside={
              <div className="relative w-full md:w-72">
                <label htmlFor={`${uid}-f`} className="sr-only">
                  Filter the codes
                </label>
                <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-steel-400" />
                <input
                  id={`${uid}-f`}
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  placeholder="Code or word, e.g. seal"
                  className="h-12 w-full rounded border border-steel-300 bg-white pr-4 pl-11 text-[15px] text-ink placeholder:text-steel-400 hover:border-steel-400 focus-visible:border-blue-600 focus-visible:outline-offset-0"
                />
              </div>
            }
          />
        </Reveal>

        {visible.length === 0 && (
          <p role="status" className="mt-10 text-steel-600">
            No code matches “{filter.trim()}”.
          </p>
        )}
        <div className="mt-10 space-y-12">
          {visible.map((t) => (
            <div key={t.id}>
              <h3 className="text-xl font-bold text-navy-900">{t.title}</h3>
              <p className="mt-1 text-[15px] text-steel-600">{t.text}</p>
              <dl className="mt-4 gap-x-10 border-t border-steel-200 md:columns-2">
                {t.codes.map((c) => (
                  <div key={c.code} className="group flex break-inside-avoid gap-4 border-b border-steel-200 py-3 transition-colors hover:bg-blue-50/60">
                    <dt className="w-20 shrink-0">
                      <span className="inline-block rounded-sm bg-navy-900 px-2 py-1 text-sm leading-none font-bold text-white transition-colors group-hover:bg-blue-700">{c.code}</span>
                    </dt>
                    <dd className="text-[15px] leading-snug text-steel-600">{c.meaning}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}
