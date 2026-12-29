import { MailWarning, MessageCircle, Phone } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { STAGES, formatDate, rupeesShort, today, type Activity, type CrmDocument, type DocKind, type Lead, type Stage } from '../../../shared/crm'
import { day, useLoad, useSession, whatsappNumber, when } from '../api'
import { ButtonLink, Empty, Page, Panel, Pending, StageState } from '../ui'

interface Overview {
  stages: { stage: Stage; count: number; value: number }[]
  follow_ups: Lead[]
  new_leads: Lead[]
  open_quotes: { count: number; total: number }
  money: { pending: number; overdue: number; month: number }
  months: { month: string; total: number }[]
  recent: (Activity & { company: string | null; document_kind: DocKind | null })[]
  overdue: (CrmDocument & { company: string })[]
  mail_ready: boolean
}

export function Dashboard() {
  const { user } = useSession()
  const { data, error, reload } = useLoad<Overview>('/dashboard')
  if (!data) return <Pending error={error} retry={reload} />
  const on = today()
  const count = (s: Stage) => data.stages.find((x) => x.stage === s)?.count ?? 0

  return (
    <Page
      title={formatDate(on)}
      actions={
        <>
          <ButtonLink to="/leads?add=1">Add lead</ButtonLink>
          <ButtonLink to="/quotes/new" look="primary">
            New quotation
          </ButtonLink>
        </>
      }
    >
      {!data.mail_ready && (
        <p className="mb-5 flex items-start gap-2.5 rounded border border-orange-500/40 bg-white px-4 py-3">
          <MailWarning aria-hidden="true" className="mt-0.5 size-[18px] shrink-0 text-orange-600" />
          <span>
            Email is not connected, so quotations and invoices can't be sent from here yet.{' '}
            {user.role === 'owner' ? 'Add SMTP_USER and SMTP_PASS in the hosting settings; the README has the steps.' : 'Ask the owner to connect it.'}
          </span>
        </p>
      )}

      <dl className="panel mb-5 grid divide-steel-200 max-sm:divide-y sm:grid-cols-3 sm:divide-x">
        <Figure label="Awaiting payment" value={rupeesShort(data.money.pending)} to="/invoices" note={data.money.overdue ? `${rupeesShort(data.money.overdue)} overdue` : 'Nothing overdue'} bad={data.money.overdue > 0} />
        <Figure label="Quotations waiting for an answer" value={rupeesShort(data.open_quotes.total)} to="/quotes" note={`${data.open_quotes.count} open`} />
        <Figure label="Invoiced this month" value={rupeesShort(data.money.month)} to="/invoices" note="Including GST" />
      </dl>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <Panel title="Follow up today" aside={data.follow_ups.length > 0 && <span className="text-[13px] text-steel-600">{data.follow_ups.length} to contact</span>}>
            {data.follow_ups.length ? (
              <ul className="divide-y divide-steel-200">
                {data.follow_ups.map((l) => (
                  <li key={l.id} className="flex items-center gap-3 px-4 py-2.5">
                    <Link to={`/leads/${l.id}`} className="group min-w-0 flex-1">
                      <span className="block truncate font-semibold text-navy-900 group-hover:underline">{l.company || l.name}</span>
                      <span className="block truncate text-[13px] text-steel-600">
                        {l.company && `${l.name} · `}
                        {l.interest || 'No product noted'}
                      </span>
                    </Link>
                    {l.follow_up! < on && <span className="hidden text-[13px] text-danger-700 sm:block">since {formatDate(l.follow_up)}</span>}
                    {l.phone && (
                      <span className="flex shrink-0 gap-1">
                        <a href={`tel:${l.phone.replace(/\s/g, '')}`} aria-label={`Call ${l.name}`} title="Call" className="grid size-9 place-items-center rounded text-blue-700 hover:bg-blue-50">
                          <Phone aria-hidden="true" className="size-[18px]" />
                        </a>
                        <a href={`https://wa.me/${whatsappNumber(l.phone)}`} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${l.name}`} title="WhatsApp" className="grid size-9 place-items-center rounded text-success-700 hover:bg-success-50">
                          <MessageCircle aria-hidden="true" className="size-[18px]" />
                        </a>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <Empty title="No follow-ups due">Set a follow-up date on a lead and it appears here on the day.</Empty>
            )}
          </Panel>

          {data.overdue.length > 0 && (
            <Panel title="Overdue invoices">
              <ul className="divide-y divide-steel-200">
                {data.overdue.map((d) => (
                  <li key={d.id}>
                    <Link to={`/invoices/${d.id}`} className="flex items-baseline gap-4 px-4 py-2.5 hover:bg-steel-50">
                      <span className="min-w-0 flex-1 truncate">
                        <span className="font-semibold text-navy-900">{d.company}</span> <span className="text-[13px] text-steel-600">{d.number}</span>
                      </span>
                      <span className="hidden text-[13px] text-danger-700 sm:inline">due {formatDate(d.due_date)}</span>
                      <span className="font-semibold tabular-nums">{rupeesShort(d.total - d.paid)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          <Panel title="Sales before GST, last six months">
            <SalesBars months={data.months} />
          </Panel>
        </div>

        <div className="space-y-5">
          <Panel title="Pipeline">
            <ul className="divide-y divide-steel-200">
              {STAGES.slice(0, 4).map((s) => (
                <li key={s.id}>
                  <Link to={`/leads?stage=${s.id}`} className="flex items-center justify-between px-4 py-2.5 hover:bg-steel-50">
                    <StageState stage={s.id} />
                    <span className="font-semibold tabular-nums">{count(s.id)}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="border-t border-steel-200 px-4 py-2.5 text-[13px] text-steel-600">
              {count('won')} won and {count('lost')} lost so far
            </p>
          </Panel>
          <Panel title="Newest leads">
            {data.new_leads.length ? (
              <ul className="divide-y divide-steel-200">
                {data.new_leads.map((l) => (
                  <li key={l.id}>
                    <Link to={`/leads/${l.id}`} className="block px-4 py-2.5 hover:bg-steel-50">
                      <span className="block truncate font-semibold text-navy-900">{l.company || l.name}</span>
                      <span className="block truncate text-[13px] text-steel-600">{[l.interest, l.source, day(l.created_at)].filter(Boolean).join(' · ')}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty title="No new leads">Enquiries from the website arrive here by themselves.</Empty>
            )}
          </Panel>
          {data.recent.length > 0 && (
            <Panel title="Recent activity">
              <ul className="space-y-3 px-4 py-3">
                {data.recent.map((a) => (
                  <li key={a.id} className="text-[13px]">
                    <span className="line-clamp-2 text-ink">
                      {(a.company || a.lead_name) && (
                        <Link to={a.document_id ? `/${a.document_kind}s/${a.document_id}` : `/leads/${a.lead_id}`} className="font-semibold text-navy-900 hover:underline">
                          {a.company || a.lead_name}:{' '}
                        </Link>
                      )}
                      {a.body}
                    </span>
                    <span className="text-steel-600">{[a.user_name, when(a.at)].filter(Boolean).join(', ')}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
      </div>
    </Page>
  )
}

function Figure({ label, value, note, bad = false, to }: { label: string; value: string; note: string; bad?: boolean; to: string }) {
  return (
    <div className="relative px-4 py-3.5 hover:bg-steel-50">
      <dt className="text-[13px] text-steel-600">
        <Link to={to} className="after:absolute after:inset-0">
          {label}
        </Link>
      </dt>
      <dd className="mt-0.5 text-[25px] leading-tight font-bold text-navy-900 [font-stretch:85%]">{value}</dd>
      <dd className={`text-[13px] ${bad ? 'font-medium text-danger-700' : 'text-steel-600'}`}>{note}</dd>
    </div>
  )
}

const monthName = (m: string, style: 'short' | 'long') => new Date(`${m}-15T00:00:00Z`).toLocaleDateString('en-IN', { month: style, ...(style === 'long' && { year: 'numeric' }) })

/** One bar a month. The amount shows on the current month, and on the others when pointed at or focused. */
function SalesBars({ months }: { months: Overview['months'] }) {
  const [active, setActive] = useState<number | null>(null)
  const max = Math.max(...months.map((m) => m.total))
  if (!max) return <Empty title="No invoices issued yet">Each month's total appears here once you issue invoices.</Empty>
  const shown = active ?? months.length - 1
  return (
    <figure className="px-4 pt-4 pb-3">
      <ul className="grid h-44 grid-cols-6 gap-2 border-b border-steel-300" onMouseLeave={() => setActive(null)}>
        {months.map((m, i) => (
          <li
            key={m.month}
            tabIndex={0}
            aria-label={`${monthName(m.month, 'long')}: ${rupeesShort(m.total)}`}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onBlur={() => setActive(null)}
            className="relative flex flex-col items-center justify-end"
          >
            <span aria-hidden="true" className={`mb-1 text-[12.5px] font-semibold whitespace-nowrap tabular-nums ${i === shown ? '' : 'invisible'}`}>
              {rupeesShort(m.total)}
            </span>
            <span aria-hidden="true" className={`w-full max-w-11 rounded-t-[4px] transition-colors ${i === shown ? 'bg-blue-600' : 'bg-blue-600/45'}`} style={{ height: `${(m.total / max) * 82}%`, minHeight: m.total ? 2 : 0 }} />
          </li>
        ))}
      </ul>
      <div aria-hidden="true" className="mt-1.5 grid grid-cols-6 gap-2 text-center text-[12.5px] text-steel-600">
        {months.map((m) => (
          <span key={m.month}>{monthName(m.month, 'short')}</span>
        ))}
      </div>
    </figure>
  )
}
