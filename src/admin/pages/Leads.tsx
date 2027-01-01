import { ChevronDown, Columns3, Download, List } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { STAGES, formatDate, rupeesShort, today, type Lead, type Stage } from '../../../shared/crm'
import { api, asError, day, notify, useLoad, useSettled } from '../api'
import { LeadDialog, LostDialog } from '../LeadDialog'
import { Button, ButtonAnchor, Empty, Page, Pending, SearchBox, StageState } from '../ui'

const filters = [{ id: 'open', label: 'Open' }, ...STAGES, { id: 'all', label: 'All' }]

export function Leads() {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const stage = params.get('stage') ?? 'open'
  const board = params.get('view') === 'board'
  const [search, setSearch] = useState('')
  const q = useSettled(search)
  const { data, error, reload } = useLoad<{ rows: Lead[]; more: boolean }>(`/leads?stage=${board ? 'all' : stage}&q=${encodeURIComponent(q)}`)

  const put = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(changes)) {
      if (v === null) next.delete(k)
      else next.set(k, v)
    }
    setParams(next, { replace: true })
  }

  return (
    <Page
      title="Leads"
      actions={
        <>
          <ButtonAnchor href="/api/leads.csv" download title="Download all leads as a spreadsheet">
            <Download aria-hidden="true" className="size-4" /> Export
          </ButtonAnchor>
          <Button look="primary" onClick={() => put({ add: '1' })}>
            Add lead
          </Button>
        </>
      }
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <SearchBox value={search} onChange={setSearch} label="Search name, company, phone, product" />
        <div className="flex rounded border border-steel-300 bg-white p-0.5" role="group" aria-label="View">
          {([['list', 'List', List], ['board', 'Board', Columns3]] as const).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              aria-pressed={board === (id === 'board')}
              onClick={() => put({ view: id === 'board' ? 'board' : null })}
              className="flex h-8 items-center gap-1.5 rounded-[2px] px-3 text-[13px] font-semibold text-steel-600 aria-pressed:bg-navy-900 aria-pressed:text-white"
            >
              <Icon aria-hidden="true" className="size-4" /> {label}
            </button>
          ))}
        </div>
      </div>
      {!board && (
        <div className="-mx-4 mb-3 flex gap-1 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="group" aria-label="Stage">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={stage === f.id}
              onClick={() => put({ stage: f.id === 'open' ? null : f.id })}
              className="h-8 shrink-0 rounded px-3 text-[13px] font-semibold text-steel-600 hover:bg-steel-200 aria-pressed:bg-steel-200 aria-pressed:text-navy-900"
            >
              {f.label}
            </button>
          ))}
        </div>
      )}

      {!data ? <Pending error={error} retry={reload} /> : board ? <Board rows={data.rows} reload={reload} /> : <Table rows={data.rows} searching={Boolean(q) || stage !== 'open'} reload={reload} />}
      {data?.more && <p className="mt-3 text-[13px] text-steel-600">Showing the newest 300. Search to find older leads.</p>}
      {params.has('add') && <LeadDialog onClose={() => put({ add: null })} onSaved={(l) => navigate(`/leads/${l.id}`)} />}
    </Page>
  )
}

/** Changing a lead's stage from the list or the board; a lost lead needs a reason first. */
function useStageMoves(reload: () => void) {
  const [moved, setMoved] = useState<Record<number, Stage>>({})
  const [losing, setLosing] = useState<number | null>(null)
  const stageOf = (l: Lead) => moved[l.id] ?? l.stage
  const move = async (id: number, stage: Stage, lost_reason = '') => {
    setMoved((m) => ({ ...m, [id]: stage }))
    try {
      await api('PATCH', `/leads/${id}`, { stage, lost_reason })
      notify(`Moved to ${STAGES.find((s) => s.id === stage)?.label}`)
      reload()
    } catch (e) {
      setMoved((m) => Object.fromEntries(Object.entries(m).filter(([key]) => Number(key) !== id)))
      notify(asError(e).message, true)
    }
  }
  const choose = (id: number, stage: Stage) => (stage === 'lost' ? setLosing(id) : move(id, stage))
  const dialog = losing !== null && (
    <LostDialog
      onClose={() => setLosing(null)}
      onConfirm={async (reason) => {
        await move(losing, 'lost', reason)
        setLosing(null)
      }}
    />
  )
  return { stageOf, choose, dialog }
}

function FollowUp({ date }: { date: string | null }) {
  if (!date) return <span className="text-steel-400">–</span>
  const on = today()
  return <span className={date < on ? 'text-danger-700' : date === on ? 'font-semibold text-orange-700' : ''}>{date === on ? 'Today' : formatDate(date)}</span>
}

function Table({ rows, searching, reload }: { rows: Lead[]; searching: boolean; reload: () => void }) {
  const { stageOf, choose, dialog } = useStageMoves(reload)
  if (!rows.length)
    return (
      <div className="panel">
        {searching ? <Empty title="No leads match">Try fewer words or another stage.</Empty> : <Empty title="No open leads">Website enquiries arrive here by themselves. Add the ones that come by phone, WhatsApp or in person.</Empty>}
      </div>
    )
  return (
    <div className="panel">
      <table className="w-full">
        <thead className="border-b border-steel-200 max-md:hidden">
          <tr>
            <th className="th">Lead</th>
            <th className="th">Interested in</th>
            <th className="th">Stage</th>
            <th className="th">Follow up</th>
            <th className="th hidden xl:table-cell">Assigned to</th>
            <th className="th text-right">Value</th>
            <th className="th hidden xl:table-cell">Received</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-steel-200">
          {rows.map((l) => (
            <tr key={l.id} className="relative hover:bg-steel-50 max-md:grid max-md:grid-cols-[minmax(0,1fr)_auto] max-md:gap-x-3 max-md:px-4 max-md:py-3">
              <td className="td max-w-52 max-md:max-w-none max-md:p-0">
                <Link to={`/leads/${l.id}`} className="block truncate font-semibold text-navy-900 after:absolute after:inset-0">
                  {l.company || l.name}
                </Link>
                <span className="block truncate text-[13px] text-steel-600">{[l.company && l.name, l.phone || l.email].filter(Boolean).join(' · ')}</span>
              </td>
              <td className="td max-w-52 max-md:order-3 max-md:max-w-none max-md:p-0">
                <span className="block truncate max-md:text-[13px]">{l.interest || '–'}</span>
              </td>
              <td className="td py-1.5 max-md:p-0 max-md:text-right">
                <div className="relative z-10 inline-flex h-8 items-center gap-1 rounded border border-transparent px-1.5 hover:border-steel-300 hover:bg-white has-focus-visible:border-blue-600 max-md:px-0 max-md:hover:border-transparent">
                  <StageState stage={stageOf(l)} />
                  <ChevronDown aria-hidden="true" className="size-3.5 text-steel-600" />
                  <select
                    value={stageOf(l)}
                    onChange={(e) => choose(l.id, e.target.value as Stage)}
                    aria-label={`Stage of ${l.company || l.name}`}
                    title="Change the stage"
                    className="absolute inset-0 size-full cursor-pointer opacity-0"
                  >
                    {STAGES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              </td>
              <td className="td whitespace-nowrap max-md:order-4 max-md:p-0 max-md:text-right max-md:text-[13px]">
                <FollowUp date={l.follow_up} />
              </td>
              <td className="td hidden whitespace-nowrap xl:table-cell">{l.owner_name ?? '–'}</td>
              <td className="td text-right tabular-nums max-md:hidden">{l.value ? rupeesShort(l.value) : '–'}</td>
              <td className="td hidden whitespace-nowrap text-steel-600 xl:table-cell">{day(l.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {dialog}
    </div>
  )
}

/** The pipeline as columns. Cards can be dragged; on phones, and with a keyboard, the stage is changed on the lead's own page. */
function Board({ rows, reload }: { rows: Lead[]; reload: () => void }) {
  const [over, setOver] = useState<Stage | null>(null)
  const { stageOf, choose, dialog } = useStageMoves(reload)
  return (
    <>
      <div className="-mx-4 grid snap-x auto-cols-[minmax(230px,1fr)] grid-flow-col gap-3 overflow-x-auto px-4 pb-3 sm:mx-0 sm:px-0">
        {STAGES.map((s) => {
          const list = rows.filter((l) => stageOf(l) === s.id)
          const value = list.reduce((a, l) => a + l.value, 0)
          return (
            <section
              key={s.id}
              aria-label={s.label}
              onDragOver={(e) => {
                e.preventDefault()
                setOver(s.id)
              }}
              onDragLeave={() => setOver(null)}
              onDrop={(e) => {
                e.preventDefault()
                setOver(null)
                const id = Number(e.dataTransfer.getData('text/plain'))
                const lead = rows.find((l) => l.id === id)
                if (!lead || stageOf(lead) === s.id) return
                choose(id, s.id)
              }}
              className={`min-h-72 snap-start rounded p-2 transition-colors ${over === s.id ? 'bg-blue-50 ring-2 ring-blue-600 ring-inset' : 'bg-steel-100'}`}
            >
              <h2 className="flex items-center justify-between px-1.5 pt-1 pb-2.5">
                <StageState stage={s.id} />
                <span className="text-[12.5px] text-steel-600 tabular-nums">
                  {list.length}
                  {value > 0 && ` · ${rupeesShort(value)}`}
                </span>
              </h2>
              <ul className="space-y-2">
                {list.map((l) => (
                  <li key={l.id} draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', String(l.id))} className="relative cursor-grab rounded border border-steel-200 bg-white p-3 hover:border-steel-400 active:cursor-grabbing">
                    <Link to={`/leads/${l.id}`} draggable={false} className="block truncate font-semibold text-navy-900 after:absolute after:inset-0">
                      {l.company || l.name}
                    </Link>
                    <span className="line-clamp-2 text-[13px] text-steel-600">{l.interest || l.message || 'No product noted'}</span>
                    <span className="mt-1.5 flex justify-between text-[12.5px]">
                      <span>{s.id === 'won' || s.id === 'lost' ? day(l.created_at) : <FollowUp date={l.follow_up} />}</span>
                      {l.value > 0 && <span className="font-semibold tabular-nums">{rupeesShort(l.value)}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
      {dialog}
    </>
  )
}
