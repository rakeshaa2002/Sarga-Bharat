import { ArrowRight, Mail, MessageCircle, Phone, StickyNote, UsersRound, type LucideIcon } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { STAGES, addDays, rupeesShort, today, type Activity, type Lead as LeadRecord, type Stage } from '../../../shared/crm'
import { api, day, notify, useAction, useLoad, useSession, whatsappNumber, when } from '../api'
import { DocumentRows, type DocumentRow } from '../DocumentRows'
import { LeadDialog, LostDialog } from '../LeadDialog'
import { Area, Button, ButtonAnchor, Field, FormError, Input, Page, Panel, Pending } from '../ui'

const kinds: { id: string; label: string; icon: LucideIcon; prompt: string }[] = [
  { id: 'call', label: 'Call', icon: Phone, prompt: 'What was said on the call?' },
  { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle, prompt: 'What was agreed on WhatsApp?' },
  { id: 'email', label: 'Email', icon: Mail, prompt: 'What was the email about?' },
  { id: 'meeting', label: 'Meeting', icon: UsersRound, prompt: 'What came out of the meeting?' },
  { id: 'note', label: 'Note', icon: StickyNote, prompt: 'Anything worth remembering' },
]

export function Lead() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, people } = useSession()
  const { data, error, reload } = useLoad<{ lead: LeadRecord; activities: Activity[]; documents: DocumentRow[] }>(`/leads/${id}`)
  const [editing, setEditing] = useState(false)
  const [losing, setLosing] = useState(false)
  const change = useAction()
  if (!data) return <Pending error={error} retry={reload} />
  const { lead, activities, documents } = data

  const patch = (body: Partial<LeadRecord>) =>
    change.run(async () => {
      await api('PATCH', `/leads/${lead.id}`, body)
      reload()
    })
  const setStage = (stage: Stage) => (stage === 'lost' ? setLosing(true) : patch({ stage }))
  const quote = () =>
    change.run(async () => {
      const customer = await api<{ id: number }>('POST', `/leads/${lead.id}/customer`)
      navigate(`/quotes/new?lead=${lead.id}&customer=${customer.id}`)
    })
  const remove = () => {
    if (!window.confirm(`Delete ${lead.company || lead.name} and its history? This can't be undone.`)) return
    change.run(async () => {
      await api('DELETE', `/leads/${lead.id}`)
      notify('Lead deleted')
      navigate('/leads')
    })
  }
  const step = STAGES.findIndex((s) => s.id === lead.stage)

  return (
    <Page
      back={{ to: '/leads', label: 'Leads' }}
      title={lead.company || lead.name}
      actions={
        <>
          <Button onClick={() => setEditing(true)}>Edit</Button>
          <Button look="primary" onClick={quote} busy={change.busy}>
            Make quotation
          </Button>
        </>
      }
    >
      <div className="mb-5 grid grid-cols-3 gap-1 md:grid-cols-6" role="group" aria-label="Stage">
        {STAGES.map((s, i) => {
          const passed = lead.stage !== 'lost' && i < step && s.id !== 'lost'
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={s.id === lead.stage}
              disabled={change.busy}
              onClick={() => s.id !== lead.stage && setStage(s.id)}
              className={`h-9 rounded-[2px] border-b-[3px] px-2 text-[13px] font-semibold transition-colors ${
                s.id === lead.stage ? (s.id === 'lost' ? 'border-steel-400 bg-steel-200 text-ink' : s.id === 'won' ? 'border-success-700 bg-success-50 text-success-700' : 'border-orange-600 bg-white text-navy-900') : passed ? 'border-navy-700 bg-white text-steel-600 hover:text-navy-900' : 'border-steel-300 bg-steel-100 text-steel-600 hover:bg-white hover:text-navy-900'
              }`}
            >
              {s.label}
            </button>
          )
        })}
      </div>
      <FormError error={change.error} />
      {lead.stage === 'lost' && lead.lost_reason && <p className="mb-5 text-steel-600">Lost because: {lead.lost_reason}</p>}

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-5 max-lg:order-2">
          <Compose key={lead.id} lead={lead} onSaved={reload} />
          <Panel title="History">
            <ol className="px-4 py-1">
              {activities.map((a) => {
                const Icon = kinds.find((k) => k.id === a.kind)?.icon ?? ArrowRight
                const spoken = kinds.some((k) => k.id === a.kind)
                return (
                  <li key={a.id} className="flex gap-3 border-b border-steel-100 py-3 last:border-0">
                    <Icon aria-hidden="true" className={`mt-0.5 size-4 shrink-0 ${spoken ? 'text-blue-700' : 'text-steel-400'}`} />
                    <div className="min-w-0">
                      <p className={`break-words whitespace-pre-line ${spoken ? '' : 'text-steel-600'}`}>
                        {a.document_id && !a.body.endsWith('removed') ? (
                          <DocumentLink id={a.document_id} rows={documents}>
                            {a.body}
                          </DocumentLink>
                        ) : (
                          a.body
                        )}
                      </p>
                      <p className="text-[12.5px] text-steel-600">{[a.user_name, when(a.at)].filter(Boolean).join(', ')}</p>
                    </div>
                  </li>
                )
              })}
            </ol>
          </Panel>
        </div>

        <div className="space-y-5 max-lg:order-1">
          <Panel>
            {(lead.phone || lead.email) && (
              <div className="flex flex-wrap gap-2 border-b border-steel-200 p-3">
                {lead.phone && (
                  <>
                    <ButtonAnchor small href={`tel:${lead.phone.replace(/\s/g, '')}`}>
                      <Phone aria-hidden="true" className="size-4 text-blue-700" /> Call
                    </ButtonAnchor>
                    <ButtonAnchor small href={`https://wa.me/${whatsappNumber(lead.phone)}`} target="_blank" rel="noopener noreferrer">
                      <MessageCircle aria-hidden="true" className="size-4 text-success-700" /> WhatsApp
                    </ButtonAnchor>
                  </>
                )}
                {lead.email && (
                  <ButtonAnchor small href={`mailto:${lead.email}`}>
                    <Mail aria-hidden="true" className="size-4 text-blue-700" /> Email
                  </ButtonAnchor>
                )}
              </div>
            )}
            <dl className="grid grid-cols-[7rem_minmax(0,1fr)] gap-y-2.5 px-4 py-3.5">
              <Row label="Contact">{lead.name}</Row>
              <Row label="Phone">{lead.phone}</Row>
              <Row label="Email">{lead.email}</Row>
              <Row label="Interested in">{lead.interest}</Row>
              <Row label="Quantity">{lead.quantity}</Row>
              <Row label="Expected value">{lead.value > 0 && rupeesShort(lead.value)}</Row>
              <Row label="Came from">
                {lead.source}, {day(lead.created_at)}
              </Row>
              {lead.customer_id && (
                <Row label="Customer">
                  <Link to={`/customers/${lead.customer_id}`} className="font-medium text-blue-700 hover:underline">
                    Open record
                  </Link>
                </Row>
              )}
            </dl>
            {lead.message && <p className="border-t border-steel-200 px-4 py-3.5 leading-relaxed break-words whitespace-pre-line">{lead.message}</p>}
            <div className="grid grid-cols-2 gap-3 border-t border-steel-200 p-4">
              <Field label="Follow up on">
                <Input type="date" key={lead.follow_up} defaultValue={lead.follow_up ?? ''} onBlur={(e) => e.target.value !== (lead.follow_up ?? '') && patch({ follow_up: e.target.value || null })} />
              </Field>
              <Field label="Assigned to">
                <select className="field h-10" value={lead.owner_id ?? ''} onChange={(e) => patch({ owner_id: e.target.value ? Number(e.target.value) : null })}>
                  <option value="">Nobody yet</option>
                  {people.filter((p) => p.active || p.id === lead.owner_id).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </Panel>
          {documents.length > 0 && (
            <Panel title="Quotations and invoices">
              <DocumentRows rows={documents} />
            </Panel>
          )}
        </div>
      </div>
      {user.role === 'owner' && (
        <Button look="danger" small className="mt-6" onClick={remove}>
          Delete lead
        </Button>
      )}

      {editing && (
        <LeadDialog
          lead={lead}
          onClose={() => setEditing(false)}
          onSaved={() => {
            setEditing(false)
            reload()
          }}
        />
      )}
      {losing && (
        <LostDialog
          onClose={() => setLosing(false)}
          onConfirm={async (lost_reason) => {
            await api('PATCH', `/leads/${lead.id}`, { stage: 'lost', lost_reason })
            setLosing(false)
            reload()
          }}
        />
      )}
    </Page>
  )
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  if (!children) return null
  return (
    <>
      <dt className="text-[13px] text-steel-600">{label}</dt>
      <dd className="break-words">{children}</dd>
    </>
  )
}

function DocumentLink({ id, rows, children }: { id: number; rows: DocumentRow[]; children: ReactNode }) {
  const d = rows.find((r) => r.id === id)
  return d ? (
    <Link to={`/${d.kind}s/${id}`} className="hover:text-navy-900 hover:underline">
      {children}
    </Link>
  ) : (
    children
  )
}

/** Notes what happened and when to get back to them, in one go. */
function Compose({ lead, onSaved }: { lead: LeadRecord; onSaved: () => void }) {
  const [kind, setKind] = useState('call')
  const [body, setBody] = useState('')
  const [next, setNext] = useState('')
  const { busy, error, run } = useAction()
  const save = (e: FormEvent) => {
    e.preventDefault()
    run(async () => {
      await api('POST', `/leads/${lead.id}/activities`, { kind, body, ...(next && { follow_up: next }) })
      setBody('')
      setNext('')
      onSaved()
    })
  }
  const on = today()
  return (
    <form onSubmit={save} className="panel p-4">
      <div className="flex flex-wrap gap-1" role="group" aria-label="What happened">
        {kinds.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" aria-pressed={kind === id} onClick={() => setKind(id)} className="flex h-8 items-center gap-1.5 rounded px-2.5 text-[13px] font-semibold text-steel-600 hover:bg-steel-100 aria-pressed:bg-navy-900 aria-pressed:text-white">
            <Icon aria-hidden="true" className="size-4" /> {label}
          </button>
        ))}
      </div>
      <Area rows={3} required aria-label="Details" className="mt-3" placeholder={kinds.find((k) => k.id === kind)!.prompt} value={body} onChange={(e) => setBody(e.target.value)} />
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 text-[13px]">
          <span className="mr-1 text-steel-600">Next follow-up</span>
          {([[1, 'Tomorrow'], [3, '3 days'], [7, 'A week']] as const).map(([days, label]) => (
            <button key={days} type="button" aria-pressed={next === addDays(on, days)} onClick={() => setNext(next === addDays(on, days) ? '' : addDays(on, days))} className="h-8 rounded border border-steel-300 px-2.5 font-medium hover:border-steel-400 aria-pressed:border-blue-600 aria-pressed:bg-blue-50 aria-pressed:text-blue-700">
              {label}
            </button>
          ))}
          <Input type="date" aria-label="Next follow-up date" min={on} className="h-8! w-36! text-[13px]!" value={next} onChange={(e) => setNext(e.target.value)} />
        </div>
        <Button type="submit" look="dark" busy={busy}>
          Save
        </Button>
      </div>
      <div className="mt-3 empty:hidden">
        <FormError error={error} />
      </div>
    </form>
  )
}
