import { FileDown, Mail, MessageCircle, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { STATES, computeTotals, docState, formatDate, rupees, type Activity, type CrmDocument, type DocKind, type Payment, type Settings } from '../../../shared/crm'
import { api, asError, notify, useAction, useLoad, useSession, when, whatsappNumber } from '../api'
import { CancelDialog, PaymentDialog, SendDialog } from '../DocumentDialogs'
import { DocumentRows, type DocumentRow } from '../DocumentRows'
import { Button, ButtonAnchor, ButtonLink, DocState, FormError, Page, Panel, Pending } from '../ui'

interface View {
  document: CrmDocument
  seller_state: string
  shared: boolean
  payments: Payment[]
  activities: Activity[]
  related: DocumentRow[]
}

export function DocumentView({ kind }: { kind: DocKind }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useSession()
  const { data, error, reload } = useLoad<View>(`/documents/${id}`)
  const { data: company } = useLoad<{ settings: Settings }>('/settings')
  const [dialog, setDialog] = useState<'send' | 'remind' | 'pay' | 'cancel' | null>(null)
  const { busy, error: failed, run } = useAction()
  if (!data || String(data.document.id) !== id) return <Pending error={error} retry={reload} />
  const { document: d, payments, activities, related } = data
  const invoice = d.kind === 'invoice'
  const draft = d.status === 'draft'
  const state = docState(d).id
  const pending = d.total - d.paid
  const interState = d.place_of_supply !== data.seller_state
  const t = computeTotals(d.lines, interState)

  const act = (path: string, body: unknown, done: (r: { id: number }) => void) => run(async () => done(await api<{ id: number }>('POST', `/documents/${d.id}/${path}`, body)))
  const setStatus = (status: string) => act('status', { status }, reload)
  const issue = () => {
    if (window.confirm(`Issue this invoice for ₹${rupees(d.total)}? It gets the next number and can't be edited afterwards.`)) act('issue', {}, reload)
  }
  const makeInvoice = () => {
    const made = related.filter((r) => r.kind === 'invoice' && r.status !== 'cancelled')
    if (made.length && !window.confirm(`This quotation already has ${made.length === 1 ? 'an invoice' : `${made.length} invoices`}. Make another, for a part delivery for example?`)) return
    act('invoice', {}, (r) => navigate(`/invoices/${r.id}/edit`))
  }
  const whatsapp = async () => {
    // opened before the request, while the click still counts, or the browser blocks it
    const tab = window.open('', '_blank')
    try {
      const { path } = await api<{ path: string }>('POST', `/documents/${d.id}/share`)
      const hello = `Hello${d.party.contact ? ` ${d.party.contact}` : ''}, here is our ${invoice ? 'invoice' : 'quotation'} ${d.number} for ₹${rupees(d.total)}: ${window.location.origin}${path}`
      const url = `https://wa.me/${whatsappNumber(d.party.phone)}?text=${encodeURIComponent(hello)}`
      if (tab) {
        tab.opener = null
        tab.location.href = url
      } else window.location.href = url
      reload()
    } catch (e) {
      tab?.close()
      notify(asError(e).message, true)
    }
  }
  const unshare = () =>
    run(async () => {
      await api('DELETE', `/documents/${d.id}/share`)
      notify('The link no longer opens')
      reload()
    })
  const remove = () => {
    if (!window.confirm('Delete this draft?')) return
    run(async () => {
      await api('DELETE', `/documents/${d.id}`)
      navigate(`/${kind}s`)
    })
  }
  const removePayment = (p: Payment) => {
    if (!window.confirm(`Remove the payment of ₹${rupees(p.amount)}?`)) return
    run(async () => {
      await api('DELETE', `/documents/${d.id}/payments/${p.id}`)
      reload()
    })
  }

  const sendable = invoice ? d.status === 'issued' : true
  // the next sensible step is the orange button
  const next = invoice ? (draft ? 'issue' : !d.sent_at ? 'send' : pending > 0 ? 'pay' : '') : draft ? 'send' : d.status === 'accepted' ? 'invoice' : ''

  return (
    <Page
      back={{ to: `/${kind}s`, label: invoice ? 'Invoices' : 'Quotations' }}
      title={
        <>
          {d.number ?? 'Invoice draft'} <DocState doc={d} />
        </>
      }
      actions={
        <>
          <ButtonAnchor href={`/api/documents/${d.id}/pdf`} target="_blank" rel="noopener">
            <FileDown aria-hidden="true" className="size-4" /> PDF
          </ButtonAnchor>
          {(invoice ? draft : draft || d.status === 'sent') && <ButtonLink to={`/${kind}s/${d.id}/edit`}>Edit</ButtonLink>}
          {sendable && (
            <>
              <Button onClick={whatsapp}>
                <MessageCircle aria-hidden="true" className="size-4 text-success-700" /> WhatsApp
              </Button>
              <Button look={next === 'send' ? 'primary' : 'plain'} onClick={() => setDialog('send')}>
                <Mail aria-hidden="true" className="size-4" /> {d.sent_at ? 'Email again' : 'Email'}
              </Button>
            </>
          )}
          {invoice && draft && (
            <Button look="primary" busy={busy} onClick={issue}>
              Issue invoice
            </Button>
          )}
          {invoice && d.status === 'issued' && pending > 0 && (
            <Button look={next === 'pay' ? 'primary' : 'plain'} onClick={() => setDialog('pay')}>
              Record payment
            </Button>
          )}
          {!invoice && d.status !== 'rejected' && (
            <Button look={next === 'invoice' ? 'primary' : 'plain'} busy={busy} onClick={makeInvoice}>
              Make invoice
            </Button>
          )}
        </>
      }
    >
      <div className="mb-4 empty:hidden">
        <FormError error={failed} />
      </div>
      {!invoice && d.status === 'sent' && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded border border-steel-200 bg-white px-4 py-3">
          <span>{state === 'expired' ? `This quotation expired on ${formatDate(d.due_date)}. Did the customer reply?` : 'Has the customer replied?'}</span>
          <span className="flex gap-2">
            <Button small busy={busy} onClick={() => setStatus('accepted')}>
              Accepted
            </Button>
            <Button small busy={busy} onClick={() => setStatus('rejected')}>
              Declined
            </Button>
          </span>
        </div>
      )}
      {state === 'overdue' && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded border border-danger-700/30 bg-danger-50 px-4 py-3">
          <span className="text-danger-700">
            ₹{rupees(pending)} has been due since {formatDate(d.due_date)}.
          </span>
          <Button small onClick={() => setDialog('remind')}>
            Send reminder
          </Button>
        </div>
      )}
      {d.status === 'cancelled' && <p className="mb-5 rounded bg-steel-200 px-4 py-3">Cancelled: {d.cancel_reason}</p>}

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
        <Panel className="self-start">
          <div className="grid gap-4 border-b border-steel-200 p-4 sm:grid-cols-2">
            <div>
              <Link to={`/customers/${d.customer_id}`} className="text-[16px] font-bold text-navy-900 hover:underline">
                {d.party.company}
              </Link>
              <p className="text-[13px] leading-relaxed whitespace-pre-line text-steel-600">
                {[d.party.address, [d.party.city, d.party.pincode, STATES[d.party.state_code]].filter(Boolean).join(', '), d.party.gstin && `GSTIN ${d.party.gstin}`].filter(Boolean).join('\n')}
              </p>
            </div>
            <dl className="grid grid-cols-[auto_1fr] content-start gap-x-4 gap-y-1 text-[13px]">
              {(
                [
                  ['Date', formatDate(d.issue_date)],
                  [invoice ? 'Payment due' : 'Valid until', formatDate(d.due_date)],
                  ['Place of supply', STATES[d.place_of_supply]],
                  [invoice ? 'Customer PO' : 'Reference', [d.po_no, formatDate(d.po_date)].filter(Boolean).join(', ')],
                  ['Dispatch', d.transport],
                ] as const
              ).map(
                ([label, value]) =>
                  value && (
                    <div key={label} className="contents">
                      <dt className="text-steel-600">{label}</dt>
                      <dd className="font-medium">{value}</dd>
                    </div>
                  ),
              )}
            </dl>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem]">
              <thead className="border-b border-steel-200">
                <tr>
                  <th className="th pl-4">Item</th>
                  <th className="th">HSN/SAC</th>
                  <th className="th text-right">Qty</th>
                  <th className="th text-right">Rate</th>
                  <th className="th text-right">GST</th>
                  <th className="th pr-4 text-right">Taxable</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-steel-200 tabular-nums">
                {d.lines.map((l, i) => (
                  <tr key={i}>
                    <td className="td pl-4">
                      <span className="block font-medium">{l.description}</span>
                      {l.part_no && <span className="text-[13px] text-steel-600">{l.part_no}</span>}
                    </td>
                    <td className="td">{l.hsn || <span className="text-orange-700">Missing</span>}</td>
                    <td className="td text-right whitespace-nowrap">
                      {l.qty} {l.unit}
                    </td>
                    <td className="td text-right">
                      {rupees(l.rate)}
                      {l.discount > 0 && <span className="block text-[13px] text-steel-600">less {l.discount}%</span>}
                    </td>
                    <td className="td text-right">{l.gst}%</td>
                    <td className="td pr-4 text-right">{rupees(t.lines[i].taxable)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <dl className="ml-auto grid w-full max-w-xs grid-cols-[1fr_auto] gap-x-6 gap-y-1 border-t border-steel-200 p-4 tabular-nums">
            {([['Taxable value', t.taxable], ['CGST', t.cgst], ['SGST', t.sgst], ['IGST', t.igst], ['Round off', t.round_off]] as const).map(
              ([label, value]) =>
                value !== 0 && (
                  <div key={label} className="contents">
                    <dt className="text-steel-600">{label}</dt>
                    <dd className="text-right">{rupees(value)}</dd>
                  </div>
                ),
            )}
            <dt className="text-[16px] font-bold text-navy-900">Total</dt>
            <dd className="text-right text-[16px] font-bold text-navy-900">₹{rupees(d.total)}</dd>
          </dl>
          {(d.notes || d.terms) && (
            <div className="space-y-3 border-t border-steel-200 p-4 text-[13px] leading-relaxed whitespace-pre-line text-steel-600">
              {d.notes && <p>{d.notes}</p>}
              {d.terms && <p>{d.terms}</p>}
            </div>
          )}
        </Panel>

        <div className="space-y-5">
          {invoice && d.status === 'issued' && (
            <Panel title="Payments" aside={<span className={`text-[13px] font-semibold ${pending ? 'text-orange-700' : 'text-success-700'}`}>{pending ? `₹${rupees(pending)} pending` : 'Paid in full'}</span>}>
              {payments.length ? (
                <ul className="divide-y divide-steel-200">
                  {payments.map((p) => (
                    <li key={p.id} className="flex items-center gap-3 px-4 py-2">
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold tabular-nums">₹{rupees(p.amount)}</span>
                        <span className="block truncate text-[13px] text-steel-600">{[formatDate(p.paid_on), p.method, p.reference].filter(Boolean).join(' · ')}</span>
                      </span>
                      {user.role === 'owner' && (
                        <button type="button" onClick={() => removePayment(p)} aria-label={`Remove payment of ₹${rupees(p.amount)}`} title="Remove" className="grid size-9 place-items-center rounded text-steel-600 hover:bg-danger-50 hover:text-danger-700">
                          <Trash2 aria-hidden="true" className="size-4" />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-4 py-3 text-steel-600">Nothing received yet.</p>
              )}
            </Panel>
          )}
          {related.length > 0 && (
            <Panel title={invoice ? 'Made from' : 'Invoices'}>
              <DocumentRows rows={related} />
            </Panel>
          )}
          <Panel title="History">
            <ul className="space-y-3 px-4 py-3">
              {activities.map((a) => (
                <li key={a.id} className="text-[13px]">
                  <span className="block break-words">{a.body}</span>
                  <span className="text-steel-600">{[a.user_name, when(a.at)].filter(Boolean).join(', ')}</span>
                </li>
              ))}
            </ul>
          </Panel>
          <div className="flex flex-wrap gap-2">
            {d.lead_id && (
              <ButtonLink small to={`/leads/${d.lead_id}`}>
                Open lead
              </ButtonLink>
            )}
            <Button small busy={busy} onClick={() => act('duplicate', {}, (r) => navigate(`/${kind}s/${r.id}/edit`))}>
              Duplicate
            </Button>
            {!invoice && draft && (
              <Button small busy={busy} onClick={() => setStatus('sent')}>
                Mark as sent
              </Button>
            )}
            {data.shared && (
              <Button small busy={busy} onClick={unshare}>
                Turn off WhatsApp link
              </Button>
            )}
            {draft && !d.sent_at && (
              <Button small look="danger" busy={busy} onClick={remove}>
                Delete draft
              </Button>
            )}
            {invoice && d.status === 'issued' && user.role === 'owner' && (
              <Button small look="danger" onClick={() => setDialog('cancel')}>
                Cancel invoice
              </Button>
            )}
          </div>
        </div>
      </div>

      {(dialog === 'send' || dialog === 'remind') && company && <SendDialog doc={d} settings={company.settings} reminder={dialog === 'remind'} onClose={() => setDialog(null)} onDone={() => { setDialog(null); reload() }} />}
      {dialog === 'pay' && <PaymentDialog doc={d} onClose={() => setDialog(null)} onDone={() => { setDialog(null); reload() }} />}
      {dialog === 'cancel' && <CancelDialog doc={d} onClose={() => setDialog(null)} onDone={() => { setDialog(null); reload() }} />}
    </Page>
  )
}
