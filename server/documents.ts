import {
  DOC_NAME, GSTIN_PATTERN, PAYMENT_METHODS, STATES, addDays, computeTotals, docState, financialYear, rupees, today,
  type CrmDocument, type Customer, type Line, type Party, type Payment, type Settings,
} from '../shared/crm.js'
import { newToken } from './auth.js'
import type { Queryable } from './db.js'
import { File, HttpError, choice, csv, date, emails, flag, number, reference, requiredDate, route, text, whole, type Context } from './http.js'
import { LIST_LIMIT, advanceLead, findOr404, insert, like, log, update } from './leads.js'
import { sendMail } from './mail.js'
import { documentPdf } from './pdf.js'
import { loadSettings } from './settings.js'

type Stored = CrmDocument & { seller: Settings | null; share_token: string | null }

const partyOf = (c: Customer): Party => ({
  company: c.company, contact: c.contact, email: c.email, phone: c.phone, gstin: c.gstin, address: c.address,
  city: c.city, pincode: c.pincode, state_code: c.state_code, ship_to: c.ship_to,
})

function readLines(raw: unknown): Line[] {
  if (!Array.isArray(raw) || !raw.length) throw new HttpError(400, 'Add at least one item.', 'lines')
  if (raw.length > 200) throw new HttpError(400, 'A document can have 200 items at most.', 'lines')
  return raw.map((item, i) => {
    const b = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>
    try {
      return {
        description: text(b, 'description', 'A description', { max: 400, required: true }),
        part_no: text(b, 'part_no', 'Part number', { max: 80 }),
        hsn: text(b, 'hsn', 'HSN/SAC', { max: 8 }),
        qty: Math.round(number(b, 'qty', 'Quantity', { min: 0.001, max: 1e7 }) * 1000) / 1000,
        unit: text(b, 'unit', 'Unit', { max: 12 }) || 'Nos',
        rate: whole(b, 'rate', 'Rate', { max: 1e11 }),
        discount: Math.round(number(b, 'discount', 'Discount', { max: 100, fallback: 0 }) * 100) / 100,
        gst: Math.round(number(b, 'gst', 'GST', { max: 40 }) * 100) / 100,
      }
    } catch (e) {
      if (e instanceof HttpError) throw new HttpError(400, `Item ${i + 1}: ${e.message}`, `lines.${i}.${e.field}`)
      throw e
    }
  })
}

async function readDocument(c: Context, q: Queryable, s: Settings) {
  const b = c.body
  const customerId = reference(b, 'customer_id')
  if (!customerId) throw new HttpError(400, 'Choose a customer.', 'customer_id')
  const customer = await findOr404<Customer>(q, 'select * from customers where id = $1', customerId, 'This customer')
  const place = text(b, 'place_of_supply', 'Place of supply', { max: 2 }) || customer.state_code
  if (!STATES[place]) throw new HttpError(400, 'Choose the place of supply; it decides between CGST + SGST and IGST.', 'place_of_supply')
  const issue_date = requiredDate(b, 'issue_date', 'The date')
  const due_date = requiredDate(b, 'due_date', 'The due date')
  if (due_date < issue_date) throw new HttpError(400, 'This is before the document date.', 'due_date')
  const lines = readLines(b.lines)
  const t = computeTotals(lines, place !== s.state_code)
  return {
    customer_id: customer.id,
    lead_id: reference(b, 'lead_id'),
    party: JSON.stringify(partyOf(customer)),
    lines: JSON.stringify(lines),
    place_of_supply: place,
    issue_date,
    due_date,
    po_no: text(b, 'po_no', 'Reference', { max: 80 }),
    po_date: date(b, 'po_date', 'Reference date'),
    transport: text(b, 'transport', 'Dispatch details', { max: 200 }),
    terms: text(b, 'terms', 'Terms', { max: 5000, lines: true }),
    notes: text(b, 'notes', 'Notes', { max: 3000, lines: true }),
    taxable: t.taxable,
    tax: t.tax,
    total: t.total,
  }
}

/** Takes the next number of a yearly series. Runs inside the caller's transaction, so a failure never leaves a gap. */
async function nextNumber(q: Queryable, kind: CrmDocument['kind'], s: Settings, on: string): Promise<string> {
  const series = `${kind === 'quote' ? s.quote_prefix : s.invoice_prefix}/${financialYear(on)}`
  const { rows } = await q.query(
    'insert into counters (name, last) values ($1, 1) on conflict (name) do update set last = counters.last + 1 returning last',
    [`${kind}:${series}`],
  )
  return `${series}/${String(rows[0].last).padStart(4, '0')}`
}

const lock = (q: Queryable, id: string) => findOr404<Stored>(q, 'select * from documents where id = $1 for update', id, 'This document')
const load = (q: Queryable, id: string) => findOr404<Stored>(q, 'select * from documents where id = $1', id, 'This document')
/** An issued invoice keeps the seller details it was issued with. */
const render = async (q: Queryable, d: Stored) => documentPdf(d, d.seller ?? (await loadSettings(q)))
const fileName = (d: CrmDocument) => `${DOC_NAME[d.kind]} ${d.number ?? `draft ${d.id}`}`.replace(/[^\w-]+/g, '-') + '.pdf'
const describe = (d: CrmDocument) => `${DOC_NAME[d.kind]} ${d.number ?? '(draft)'}`

async function setStatus(q: Queryable, d: Stored, status: CrmDocument['status'], userId: number, note: string) {
  await q.query('update documents set status = $2 where id = $1', [d.id, status])
  await log(q, userId, 'document', note, d.lead_id ? { lead_id: d.lead_id, document_id: d.id } : { document_id: d.id })
}

export const documentRoutes = [
  route('GET', '/documents', 'staff', async (c) => {
    const kind = c.url.searchParams.get('kind') === 'invoice' ? 'invoice' : 'quote'
    const { rows } = await c.db.query(
      `select id, kind, number, status, issue_date, due_date, customer_id, party->>'company' as company, total, paid, sent_at from documents
       where kind = $1 and concat_ws(' ', number, party->>'company', party->>'gstin', po_no) ilike $2
       order by (number is null) desc, issue_date desc, id desc limit ${LIST_LIMIT + 1}`,
      [kind, like(c)],
    )
    return { rows: rows.slice(0, LIST_LIMIT), more: rows.length > LIST_LIMIT }
  }),
  /** Sales register for the accountant: one row per invoice and GST rate, cancelled numbers included. */
  route('GET', '/invoices.csv', 'staff', async (c) => {
    const day = (k: string, fallback: string) => (/^20\d\d-\d\d-\d\d$/.test(c.url.searchParams.get(k) ?? '') ? c.url.searchParams.get(k)! : fallback)
    const from = day('from', '2000-01-01')
    const to = day('to', '2999-12-31')
    const s = await loadSettings(c.db)
    const { rows } = await c.db.query<Stored>(
      `select * from documents where kind = 'invoice' and number is not null and issue_date between $1 and $2 order by issue_date, id`,
      [from, to],
    )
    const out = rows.flatMap((d) => {
      const cancelled = d.status === 'cancelled'
      const t = computeTotals(d.lines, d.place_of_supply !== (d.seller ?? s).state_code)
      const money = (n: number) => (cancelled ? 0 : n / 100)
      return t.summary.map((r, i) => [
        d.number, d.issue_date, d.party.company, d.party.gstin, `${d.place_of_supply}-${STATES[d.place_of_supply]}`, r.hsn, r.gst,
        money(r.taxable), money(r.cgst), money(r.sgst), money(r.igst), i ? '' : money(t.round_off), i ? '' : money(d.total), i ? '' : money(d.paid), docState(d).label,
      ])
    })
    return new File('text/csv; charset=utf-8', `sales-${from}-to-${to}.csv`, csv(
      ['Invoice no.', 'Date', 'Customer', 'GSTIN', 'Place of supply', 'HSN/SAC', 'GST %', 'Taxable value', 'CGST', 'SGST', 'IGST', 'Round off', 'Invoice total', 'Received', 'Status'], out,
    ))
  }),
  route('POST', '/documents', 'staff', async (c) => {
    const kind = choice(c.body, 'kind', 'Quotation or invoice', ['quote', 'invoice'] as const)
    const s = await loadSettings(c.db)
    return c.db.tx(async (q) => {
      const f = await readDocument(c, q, s)
      // an invoice gets its number when it is issued, so that a deleted draft leaves no gap in the series
      const doc = await insert<Stored>(q, 'documents', { kind, number: kind === 'quote' ? await nextNumber(q, 'quote', s, f.issue_date) : null, ...f })
      await log(q, c.user.id, 'document', `${describe(doc)} created, ₹${rupees(doc.total)}`, { lead_id: doc.lead_id, document_id: doc.id })
      return { id: doc.id }
    })
  }),
  route('GET', '/documents/:id', 'staff', async (c) => {
    const { seller, share_token, ...document } = await load(c.db, c.params[0])
    const [payments, activities, related] = await Promise.all([
      c.db.query<Payment>('select * from payments where document_id = $1 order by paid_on, id', [document.id]),
      c.db.query(`select a.id, a.kind, a.body, a.at, u.name as user_name from activities a left join users u on u.id = a.user_id where a.document_id = $1 order by a.at desc, a.id desc`, [document.id]),
      c.db.query('select id, kind, number, status, issue_date, due_date, total, paid from documents where quote_id = $1 or id = $2 order by id', [document.id, document.quote_id]),
    ])
    return { document, seller_state: (seller ?? (await loadSettings(c.db))).state_code, shared: Boolean(share_token), payments: payments.rows, activities: activities.rows, related: related.rows }
  }),
  route('PUT', '/documents/:id', 'staff', async (c) => {
    const s = await loadSettings(c.db)
    return c.db.tx(async (q) => {
      const old = await lock(q, c.params[0])
      if (old.kind === 'invoice' && old.status !== 'draft') throw new HttpError(409, 'An issued invoice cannot be changed. Cancel it and make a new one.')
      if (old.kind === 'quote' && !['draft', 'sent'].includes(old.status)) throw new HttpError(409, 'This quotation is closed. Duplicate it to make a new one.')
      const doc = await update<Stored>(q, 'documents', old.id, await readDocument(c, q, s))
      // the customer holds the earlier version, so a changed quotation has to be sent again
      if (old.status === 'sent') await setStatus(q, doc, 'draft', c.user.id, `${describe(doc)} revised after sending, now ₹${rupees(doc.total)}`)
      return { id: doc.id }
    })
  }),
  route('DELETE', '/documents/:id', 'staff', async (c) => {
    return c.db.tx(async (q) => {
      const d = await lock(q, c.params[0])
      if (d.status !== 'draft' || d.sent_at) throw new HttpError(409, 'Only drafts that were never sent can be deleted.')
      await q.query('delete from documents where id = $1', [d.id])
      return {}
    })
  }),
  route('POST', '/documents/:id/duplicate', 'staff', async (c) => {
    const s = await loadSettings(c.db)
    return c.db.tx(async (q) => {
      const d = await load(q, c.params[0])
      const customer = await findOr404<Customer>(q, 'select * from customers where id = $1', d.customer_id, 'This customer')
      const on = today()
      const copy = await insert<Stored>(q, 'documents', {
        kind: d.kind, number: d.kind === 'quote' ? await nextNumber(q, 'quote', s, on) : null, issue_date: on,
        due_date: addDays(on, d.kind === 'quote' ? s.quote_valid_days : s.invoice_due_days), customer_id: d.customer_id, lead_id: d.lead_id,
        party: JSON.stringify(partyOf(customer)), lines: JSON.stringify(d.lines), place_of_supply: d.place_of_supply,
        terms: d.terms, notes: d.notes, taxable: d.taxable, tax: d.tax, total: d.total,
      })
      await log(q, c.user.id, 'document', `${describe(copy)} copied from ${describe(d)}`, { lead_id: copy.lead_id, document_id: copy.id })
      return { id: copy.id }
    })
  }),
  route('POST', '/documents/:id/status', 'staff', async (c) => {
    const status = choice(c.body, 'status', 'A status', ['sent', 'accepted', 'rejected'] as const)
    return c.db.tx(async (q) => {
      const d = await lock(q, c.params[0])
      if (d.kind !== 'quote') throw new HttpError(409, 'Only quotations can be accepted or declined.')
      await setStatus(q, d, status, c.user.id, `${describe(d)} marked as ${{ sent: 'sent', accepted: 'accepted', rejected: 'declined' }[status]}`)
      if (status === 'sent') await advanceLead(q, d.lead_id, 'quoted', c.user.id)
      if (status === 'accepted') await advanceLead(q, d.lead_id, 'won', c.user.id)
      return {}
    })
  }),
  /** Starts an invoice from a quotation. */
  route('POST', '/documents/:id/invoice', 'staff', async (c) => {
    const s = await loadSettings(c.db)
    return c.db.tx(async (q) => {
      const d = await lock(q, c.params[0])
      if (d.kind !== 'quote') throw new HttpError(409, 'This is already an invoice.')
      const customer = await findOr404<Customer>(q, 'select * from customers where id = $1', d.customer_id, 'This customer')
      const on = today()
      const invoice = await insert<Stored>(q, 'documents', {
        kind: 'invoice', quote_id: d.id, issue_date: on, due_date: addDays(on, s.invoice_due_days), customer_id: d.customer_id, lead_id: d.lead_id,
        party: JSON.stringify(partyOf(customer)), lines: JSON.stringify(d.lines), place_of_supply: d.place_of_supply, po_no: d.po_no, po_date: d.po_date,
        terms: s.invoice_terms, taxable: d.taxable, tax: d.tax, total: d.total,
      })
      if (d.status !== 'accepted') await setStatus(q, d, 'accepted', c.user.id, `${describe(d)} accepted`)
      await log(q, c.user.id, 'document', `Invoice draft made from ${describe(d)}`, { lead_id: d.lead_id, document_id: invoice.id })
      await advanceLead(q, d.lead_id, 'won', c.user.id)
      return { id: invoice.id }
    })
  }),
  /** Gives an invoice its number and closes it for changes. */
  route('POST', '/documents/:id/issue', 'staff', async (c) => {
    const s = await loadSettings(c.db)
    return c.db.tx(async (q) => {
      const d = await lock(q, c.params[0])
      if (d.kind !== 'invoice' || d.status !== 'draft') throw new HttpError(409, 'This invoice has already been issued.')
      if (d.issue_date > today()) throw new HttpError(400, 'The invoice date is in the future. Change it before issuing.')
      if (!d.party.address || !d.party.state_code) throw new HttpError(400, 'A tax invoice needs the customer\'s address and state. Add them to the customer, then save this draft again.')
      const missing = d.lines.findIndex((l) => !/^\d{4,8}$/.test(l.hsn))
      if (missing >= 0) throw new HttpError(400, `Item ${missing + 1} needs an HSN or SAC code of 4 to 8 digits.`)
      if (d.total <= 0) throw new HttpError(400, 'The invoice total is zero.')
      if (!GSTIN_PATTERN.test(s.gstin)) throw new HttpError(400, 'Add the company\'s GSTIN under Settings first.')
      const no = await nextNumber(q, 'invoice', s, d.issue_date)
      if (no.length > 16) throw new HttpError(400, `GST rules allow 16 characters in an invoice number and ${no} has ${no.length}. Shorten the prefix under Settings.`)
      await q.query(`update documents set number = $2, seller = $3 where id = $1`, [d.id, no, JSON.stringify(s)])
      await setStatus(q, d, 'issued', c.user.id, `Tax Invoice ${no} issued, ₹${rupees(d.total)}`)
      return { number: no }
    })
  }),
  route('POST', '/documents/:id/cancel', 'owner', async (c) => {
    const reason = text(c.body, 'reason', 'A reason', { max: 300, required: true })
    return c.db.tx(async (q) => {
      const d = await lock(q, c.params[0])
      if (d.kind !== 'invoice' || d.status !== 'issued') throw new HttpError(409, 'Only an issued invoice can be cancelled.')
      if (d.paid > 0) throw new HttpError(409, 'Payments are recorded on this invoice. Remove them first, or issue a credit note through your accountant.')
      await q.query('update documents set cancel_reason = $2 where id = $1', [d.id, reason])
      await setStatus(q, d, 'cancelled', c.user.id, `${describe(d)} cancelled: ${reason}`)
      return {}
    })
  }),

  route('POST', '/documents/:id/payments', 'staff', async (c) => {
    const amount = whole(c.body, 'amount', 'Amount', { min: 1 })
    const paid_on = requiredDate(c.body, 'paid_on', 'The payment date')
    const method = choice(c.body, 'method', 'How it was paid', PAYMENT_METHODS)
    const ref = text(c.body, 'reference', 'Reference', { max: 120 })
    if (paid_on > today()) throw new HttpError(400, 'This date is in the future.', 'paid_on')
    return c.db.tx(async (q) => {
      const d = await lock(q, c.params[0])
      if (d.kind !== 'invoice' || d.status !== 'issued') throw new HttpError(409, 'Payments can be recorded once an invoice is issued.')
      if (amount > d.total - d.paid) throw new HttpError(400, `Only ₹${rupees(d.total - d.paid)} is pending on this invoice.`, 'amount')
      await insert(q, 'payments', { document_id: d.id, amount, paid_on, method, reference: ref })
      await q.query('update documents set paid = paid + $2 where id = $1', [d.id, amount])
      await log(q, c.user.id, 'payment', `₹${rupees(amount)} received by ${method === 'UPI' ? method : method.toLowerCase()}${ref ? ` (${ref})` : ''}`, { lead_id: d.lead_id, document_id: d.id })
      return {}
    })
  }),
  route('DELETE', '/documents/:id/payments/:id', 'owner', async (c) => {
    return c.db.tx(async (q) => {
      const d = await lock(q, c.params[0])
      const { rows } = await q.query('delete from payments where id = $1 and document_id = $2 returning amount', [c.params[1], d.id])
      if (!rows[0]) throw new HttpError(404, 'This payment was not found.')
      await q.query('update documents set paid = paid - $2 where id = $1', [d.id, rows[0].amount])
      await log(q, c.user.id, 'payment', `Payment of ₹${rupees(rows[0].amount)} removed`, { lead_id: d.lead_id, document_id: d.id })
      return {}
    })
  }),

  route('POST', '/documents/:id/send', 'staff', async (c) => {
    const to = emails(c.body, 'to', 'The email address', true)
    const cc = emails(c.body, 'cc', 'Copy to')
    const subject = text(c.body, 'subject', 'A subject', { max: 200, required: true })
    const body = text(c.body, 'body', 'A message', { max: 10000, required: true, lines: true })
    const d = await load(c.db, c.params[0])
    if (d.kind === 'invoice' && d.status !== 'issued') throw new HttpError(409, 'Issue the invoice first; then it can be sent.')
    const s = await loadSettings(c.db)
    await sendMail({ to, cc, subject, body, fromName: s.name, replyTo: s.email, attachments: [{ filename: fileName(d), content: await render(c.db, d) }] })
    await c.db.tx(async (q) => {
      await q.query(`update documents set sent_at = now(), status = case when kind = 'quote' and status = 'draft' then 'sent' else status end where id = $1`, [d.id])
      await log(q, c.user.id, 'email', `${flag(c.body, 'reminder') ? 'Payment reminder' : describe(d)} emailed to ${[...to, ...cc].join(', ')}`, { lead_id: d.lead_id, document_id: d.id })
      if (d.kind === 'quote') await advanceLead(q, d.lead_id, 'quoted', c.user.id)
    })
    return {}
  }),
  route('GET', '/documents/:id/pdf', 'staff', async (c) => {
    const d = await load(c.db, c.params[0])
    return new File('application/pdf', fileName(d), await render(c.db, d))
  }),
  /** A private link to the PDF, for WhatsApp. Anyone who has the link can open it, until it is turned off. */
  route('POST', '/documents/:id/share', 'staff', async (c) => {
    return c.db.tx(async (q) => {
      const d = await lock(q, c.params[0])
      if (d.kind === 'invoice' && d.status !== 'issued') throw new HttpError(409, 'Issue the invoice first; then it can be shared.')
      const token = d.share_token ?? newToken()
      if (!d.share_token) {
        await q.query('update documents set share_token = $2 where id = $1', [d.id, token])
        await log(q, c.user.id, 'document', 'Private link created', { lead_id: d.lead_id, document_id: d.id })
      }
      return { path: `/api/share/${token}` }
    })
  }),
  route('DELETE', '/documents/:id/share', 'staff', async (c) => {
    const d = await load(c.db, c.params[0])
    await c.db.query('update documents set share_token = null where id = $1', [d.id])
    await log(c.db, c.user.id, 'document', 'Private link turned off', { lead_id: d.lead_id, document_id: d.id })
    return {}
  }),
  route('GET', '/share/:token', 'public', async (c) => {
    const d = (await c.db.query<Stored>('select * from documents where share_token = $1', [c.params[0]])).rows[0]
    if (!d) throw new HttpError(404, 'This link is no longer available. Please ask us for a new one.')
    return new File('application/pdf', fileName(d), await render(c.db, d))
  }),
]
