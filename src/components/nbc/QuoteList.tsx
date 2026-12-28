import { AnimatePresence, m } from 'framer-motion'
import { ChevronUp, ClipboardList, X } from 'lucide-react'
import { useState } from 'react'
import { useEnquiry } from '../../context/enquiry-context'
import { whatsappLink } from '../../data/company'
import { ease } from '../../lib/motion'
import { routes } from '../../lib/routes'
import { ButtonLink } from '../ui/Button'
import { WhatsAppIcon } from '../ui/WhatsAppButton'

interface QuoteListProps {
  /** part number → quantity as typed */
  picked: Record<string, string>
  onQuantity: (no: string, qty: string) => void
  onRemove: (no: string) => void
  onClear: () => void
}

/**
 * The part numbers chosen in the finder, sent together by WhatsApp or through the enquiry form. A side panel on wide
 * screens; on phones and tablets a bar at the foot of the results that opens upwards.
 */
export function QuoteList({ picked, onQuantity, onRemove, onClear }: QuoteListProps) {
  const { requestInterest } = useEnquiry()
  const [expanded, setExpanded] = useState(false)
  const items = Object.entries(picked)
  const lines = items.map(([no, qty], i) => `${i + 1}. NBC ${no}${qty ? `, ${qty} nos` : ''}`).join('\n')

  return (
    <aside
      aria-labelledby="quote-list-title"
      className={`on-dark rounded-lg bg-navy-900 text-white shadow-raised lg:sticky lg:top-28 lg:block ${
        items.length ? 'sticky bottom-3 z-20 max-lg:mt-5 max-lg:mr-16' : 'max-lg:hidden'
      }`}
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3.5 lg:px-6 lg:pt-6 lg:pb-0">
        <h3 id="quote-list-title" className="flex items-center gap-2.5 text-base font-bold lg:text-lg">
          <ClipboardList aria-hidden="true" className="size-5 text-cyan-400" strokeWidth={1.9} />
          Quote list
          {items.length > 0 && (
            <m.span key={items.length} initial={{ scale: 1.5 }} animate={{ scale: 1 }} className="grid h-6 min-w-6 place-items-center rounded-full bg-orange-600 px-1.5 text-[13px] leading-none tabular-nums">
              {items.length}
            </m.span>
          )}
        </h3>
        {items.length > 0 && (
          <button type="button" onClick={onClear} className="hidden text-sm font-semibold text-steel-300 underline-offset-4 hover:text-white hover:underline lg:block">
            Clear
          </button>
        )}
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls="quote-list-body"
          onClick={() => setExpanded((e) => !e)}
          className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-sm font-semibold text-cyan-400 lg:hidden"
        >
          {expanded ? 'Hide' : 'Review and send'}
          <ChevronUp aria-hidden="true" className={`size-4 transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`} />
        </button>
      </div>

      <div id="quote-list-body" className={`px-4 pb-4 lg:block lg:px-6 lg:pt-3 lg:pb-6 ${expanded ? '' : 'hidden'}`}>
        {items.length === 0 ? (
          <p className="text-[15px] leading-relaxed text-steel-300">Add the numbers you need, with quantities, and send them to us together for one quotation.</p>
        ) : (
          <>
            <ul className="max-h-[38vh] space-y-2 overflow-y-auto pr-1 lg:max-h-[46vh]">
              <AnimatePresence initial={false}>
                {items.map(([no, qty]) => (
                  <m.li
                    key={no}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 16 }}
                    transition={{ duration: 0.25, ease }}
                    className="flex items-center gap-2 rounded bg-white/[0.07] py-1.5 pr-1 pl-3"
                  >
                    <span className="min-w-0 flex-1 text-[15px] leading-snug font-semibold break-words">{no}</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={qty}
                      onChange={(e) => onQuantity(no, e.target.value.replace(/\D/g, ''))}
                      aria-label={`Quantity of ${no}`}
                      placeholder="Qty"
                      className="h-9 w-16 rounded border border-white/20 bg-navy-950 px-2 text-center text-[15px] text-white placeholder:text-steel-400 focus-visible:border-cyan-400"
                    />
                    <button type="button" onClick={() => onRemove(no)} aria-label={`Remove ${no}`} className="grid size-9 place-items-center rounded text-steel-300 hover:bg-white/10 hover:text-white">
                      <X aria-hidden="true" className="size-4" />
                    </button>
                  </m.li>
                ))}
              </AnimatePresence>
            </ul>
            <div className="mt-4 grid gap-2.5">
              <a
                href={whatsappLink(`Hello Sarga Bharath Industries, please send a quotation for these NBC bearings:\n${lines}`)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 rounded bg-[#15803d] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#166534]"
              >
                <WhatsAppIcon className="size-[18px]" />
                Send on WhatsApp
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <ButtonLink to={routes.contact} onClick={() => requestInterest('NBC Bearings', `Please send a quotation for these NBC bearings:\n${lines}`)}>
                Use the enquiry form
              </ButtonLink>
              <button type="button" onClick={onClear} className="py-1 text-sm font-semibold text-steel-300 underline-offset-4 hover:text-white hover:underline lg:hidden">
                Clear the list
              </button>
            </div>
          </>
        )}
      </div>
    </aside>
  )
}
