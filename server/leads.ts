import { ACTIVITY_KINDS, GSTIN_PATTERN, SOURCES, STAGES, STATES, type Customer, type Lead } from '../shared/crm.js'
import type { Queryable } from './db.js'
import { File, HttpError, choice, csv, date, email, reference, route, text, whole, type Context } from './http.js'

const stageIds = STAGES.map((s) => s.id)
const stageLabel = (id: string) => STAGES.find((s) => s.id === id)?.label ?? id
export const LIST_LIMIT = 300

export async function log(q: Queryable, userId: number | null, kind: string, body: string, to: { lead_id?: number | null; customer_id?: number | null; document_id?: number | null }) {
  await q.query('insert into activities (kind, body, user_id, lead_id, customer_id, document_id) values ($1, $2, $3, $4, $5, $6)', [
    kind, body, userId, to.lead_id ?? null, to.customer_id ?? null, to.document_id ?? null,
  ])
}

/** `%term%` with the wildcard characters in the term taken literally */
export const like = (c: Context) => `%${(c.url.searchParams.get('q') ?? '').trim().slice(0, 100).replace(/[\\%_]/g, '\\$&')}%`

export async function findOr404<T>(q: Queryable, sql: string, id: unknown, what: string): Promise<T> {
  const row = (await q.query<T>(sql, [id])).rows[0]
  if (!row) throw new HttpError(404, `${what} was not found. It may have been deleted.`)
  return row
}

const LEAD = 'select l.*, u.name as owner_name from leads l left join users u on u.id = l.owner_id'

type Body = Record<string, unknown>
function leadFields(b: Body) {
  const f: Record<string, unknown> = {
    name: text(b, 'name', 'A contact name', { max: 120, required: true }),
    company: text(b, 'company', 'Company', { max: 160 }),
    email: email(b, 'email', 'Email'),
    phone: text(b, 'phone', 'Phone', { max: 40 }),
    interest: text(b, 'interest', 'Product or service', { max: 200 }),
    quantity: text(b, 'quantity', 'Quantity', { max: 120 }),
    message: text(b, 'message', 'Requirement', { max: 5000, lines: true }),
    source: choice(b, 'source', 'A source', SOURCES, 'Other'),
    follow_up: date(b, 'follow_up', 'Follow-up date'),
    value: whole(b, 'value', 'Expected value', { fallback: 0 }),
    owner_id: reference(b, 'owner_id'),
  }
  if (!f.email && !f.phone) throw new HttpError(400, 'Enter a phone number or an email, so the lead can be contacted.', 'phone')
  return f
}
export async function insert<T>(q: Queryable, table: string, f: Record<string, unknown>): Promise<T> {
  const keys = Object.keys(f)
  return (await q.query<T>(`insert into ${table} (${keys.join(', ')}) values (${keys.map((_, i) => `$${i + 1}`).join(', ')}) returning *`, Object.values(f))).rows[0]
}
export async function update<T>(q: Queryable, table: string, id: number, f: Record<string, unknown>): Promise<T> {
  const keys = Object.keys(f)
  return (await q.query<T>(`update ${table} set ${keys.map((k, i) => `${k} = $${i + 2}`).join(', ')} where id = $1 returning *`, [id, ...Object.values(f)])).rows[0]
}

/** Moves a lead forward because of something done elsewhere, such as sending a quotation; never backwards. */
export async function advanceLead(q: Queryable, leadId: number | null, stage: 'quoted' | 'won', userId: number) {
  if (!leadId) return
  const from = stage === 'quoted' ? ['new', 'contacted'] : ['new', 'contacted', 'quoted', 'negotiation']
  const { rows } = await q.query('update leads set stage = $2, updated_at = now() where id = $1 and stage = any($3) returning id', [leadId, stage, from])
  if (rows[0]) await log(q, userId, 'stage', `Moved to ${stageLabel(stage)}`, { lead_id: leadId })
}

export function customerFields(b: Body) {
  const gstin = text(b, 'gstin', 'GSTIN', { max: 20 }).toUpperCase().replace(/\s/g, '')
  if (gstin && !GSTIN_PATTERN.test(gstin)) throw new HttpError(400, 'A GSTIN has 15 characters, such as 29ABCDE1234F1Z5.', 'gstin')
  const state = text(b, 'state_code', 'State', { max: 2 }) || gstin.slice(0, 2)
  if (state && !STATES[state]) throw new HttpError(400, 'Choose a state.', 'state_code')
  if (gstin && state !== gstin.slice(0, 2)) throw new HttpError(400, `This GSTIN belongs to ${STATES[gstin.slice(0, 2)] ?? 'another state'}. Correct the GSTIN or the state.`, 'state_code')
  return {
    company: text(b, 'company', 'A company name', { max: 160, required: true }),
    contact: text(b, 'contact', 'Contact person', { max: 120 }),
    email: email(b, 'email', 'Email'),
    phone: text(b, 'phone', 'Phone', { max: 40 }),
    gstin,
    address: text(b, 'address', 'Address', { max: 400, lines: true }),
    city: text(b, 'city', 'City', { max: 80 }),
    pincode: text(b, 'pincode', 'PIN code', { max: 10 }),
    state_code: state,
    ship_to: text(b, 'ship_to', 'Delivery address', { max: 400, lines: true }),
    notes: text(b, 'notes', 'Notes', { max: 5000, lines: true }),
  }
}

const TIMELINE = `select a.id, a.kind, a.body, a.lead_id, a.document_id, a.at, u.name as user_name from activities a left join users u on u.id = a.user_id`

export const leadRoutes = [
  route('GET', '/leads', 'staff', async (c) => {
    const stage = c.url.searchParams.get('stage') ?? ''
    const where = stage === 'open' ? `l.stage not in ('won', 'lost')` : stageIds.includes(stage as never) ? `l.stage = '${stage}'` : 'true'
    const due = c.url.searchParams.get('due') ? `and l.follow_up <= (now() at time zone 'Asia/Kolkata')::date and l.stage not in ('won', 'lost')` : ''
    const { rows } = await c.db.query<Lead>(
      `${LEAD} where ${where} ${due} and concat_ws(' ', l.name, l.company, l.email, l.phone, l.interest, l.message) ilike $1
       order by l.created_at desc, l.id desc limit ${LIST_LIMIT + 1}`,
      [like(c)],
    )
    return { rows: rows.slice(0, LIST_LIMIT), more: rows.length > LIST_LIMIT }
  }),
  route('GET', '/leads.csv', 'staff', async (c) => {
    const { rows } = await c.db.query(`${LEAD} order by l.id`)
    return new File('text/csv; charset=utf-8', 'leads.csv', csv(
      ['Received', 'Name', 'Company', 'Phone', 'Email', 'Interested in', 'Quantity', 'Requirement', 'Source', 'Stage', 'Lost because', 'Follow-up', 'Expected value', 'Assigned to'],
      rows.map((l) => [new Date(l.created_at), l.name, l.company, l.phone, l.email, l.interest, l.quantity, l.message, l.source, stageLabel(l.stage), l.lost_reason, l.follow_up, l.value / 100, l.owner_name]),
    ))
  }),
  route('POST', '/leads', 'staff', async (c) => {
    const f = leadFields(c.body)
    return c.db.tx(async (q) => {
      const lead = await insert<Lead>(q, 'leads', { ...f, owner_id: f.owner_id ?? c.user.id })
      await log(q, c.user.id, 'created', `Lead added (${lead.source})`, { lead_id: lead.id })
      return lead
    })
  }),
  route('GET', '/leads/:id', 'staff', async (c) => {
    const lead = await findOr404<Lead>(c.db, `${LEAD} where l.id = $1`, c.params[0], 'This lead')
    const [activities, documents] = await Promise.all([
      c.db.query(`${TIMELINE} where a.lead_id = $1 order by a.at desc, a.id desc limit 200`, [lead.id]),
      c.db.query('select id, kind, number, status, issue_date, due_date, total, paid from documents where lead_id = $1 order by id desc', [lead.id]),
    ])
    return { lead, activities: activities.rows, documents: documents.rows }
  }),
  route('PUT', '/leads/:id', 'staff', async (c) => {
    const old = await findOr404<Lead>(c.db, 'select * from leads where id = $1', c.params[0], 'This lead')
    return update<Lead>(c.db, 'leads', old.id, { ...leadFields(c.body), updated_at: new Date() })
  }),
  /** Quick changes from the board and the lead page: stage, follow-up date, person in charge. */
  route('PATCH', '/leads/:id', 'staff', async (c) => {
    return c.db.tx(async (q) => {
      const old = await findOr404<Lead>(q, 'select * from leads where id = $1 for update', c.params[0], 'This lead')
      const f: Record<string, unknown> = { updated_at: new Date() }
      if ('stage' in c.body) {
        f.stage = choice(c.body, 'stage', 'A stage', stageIds)
        f.lost_reason = f.stage === 'lost' ? text(c.body, 'lost_reason', 'Why it was lost', { max: 300, required: true }) : ''
        if (f.stage !== old.stage) await log(q, c.user.id, 'stage', `Moved from ${stageLabel(old.stage)} to ${stageLabel(f.stage as string)}${f.lost_reason ? `: ${f.lost_reason}` : ''}`, { lead_id: old.id })
      }
      if ('follow_up' in c.body) f.follow_up = date(c.body, 'follow_up', 'Follow-up date')
      if ('owner_id' in c.body) f.owner_id = reference(c.body, 'owner_id')
      return update<Lead>(q, 'leads', old.id, f)
    })
  }),
  route('DELETE', '/leads/:id', 'owner', async (c) => {
    await c.db.query('delete from leads where id = $1', [c.params[0]])
    return {}
  }),
  route('POST', '/leads/:id/activities', 'staff', async (c) => {
    const kind = choice(c.body, 'kind', 'What happened', ACTIVITY_KINDS)
    const body = text(c.body, 'body', 'A note', { max: 5000, required: true, lines: true })
    return c.db.tx(async (q) => {
      const lead = await findOr404<Lead>(q, 'select * from leads where id = $1 for update', c.params[0], 'This lead')
      await log(q, c.user.id, kind, body, { lead_id: lead.id })
      const f: Record<string, unknown> = { updated_at: new Date() }
      if ('follow_up' in c.body) f.follow_up = date(c.body, 'follow_up', 'Follow-up date')
      // speaking to a new lead makes it a contacted one
      if (lead.stage === 'new' && kind !== 'note') f.stage = 'contacted'
      return update(q, 'leads', lead.id, f)
    })
  }),
  /** The customer record for a lead, made from its details the first time. */
  route('POST', '/leads/:id/customer', 'staff', async (c) => {
    return c.db.tx(async (q) => {
      const lead = await findOr404<Lead>(q, 'select * from leads where id = $1 for update', c.params[0], 'This lead')
      if (lead.customer_id) return { id: lead.customer_id }
      const company = lead.company || lead.name
      const known = lead.email
        ? (await q.query('select id from customers where email = $1 and lower(company) = lower($2) limit 1', [lead.email, company])).rows[0]
        : undefined
      const customer = known ?? (await insert<Customer>(q, 'customers', { company, contact: lead.name, email: lead.email, phone: lead.phone }))
      await q.query('update leads set customer_id = $2 where id = $1', [lead.id, customer.id])
      if (!known) await log(q, c.user.id, 'created', 'Customer record created', { lead_id: lead.id, customer_id: customer.id })
      return { id: customer.id }
    })
  }),

  route('GET', '/customers', 'staff', async (c) => {
    const { rows } = await c.db.query(
      `select c.*, coalesce(d.invoiced, 0)::bigint as invoiced, coalesce(d.pending, 0)::bigint as pending from customers c
       left join (select customer_id, sum(total) as invoiced, sum(total - paid) as pending from documents
                  where kind = 'invoice' and status = 'issued' group by customer_id) d on d.customer_id = c.id
       where concat_ws(' ', c.company, c.contact, c.email, c.phone, c.gstin, c.city) ilike $1 order by lower(c.company), c.id limit ${LIST_LIMIT + 1}`,
      [like(c)],
    )
    return { rows: rows.slice(0, LIST_LIMIT), more: rows.length > LIST_LIMIT }
  }),
  route('POST', '/customers', 'staff', (c) => insert(c.db, 'customers', customerFields(c.body))),
  route('GET', '/customers/:id', 'staff', async (c) => {
    const customer = await findOr404<Customer>(c.db, 'select * from customers where id = $1', c.params[0], 'This customer')
    const [documents, leads] = await Promise.all([
      c.db.query('select id, kind, number, status, issue_date, due_date, total, paid from documents where customer_id = $1 order by issue_date desc, id desc', [customer.id]),
      c.db.query('select id, name, interest, stage, created_at from leads where customer_id = $1 order by id desc', [customer.id]),
    ])
    return { customer, documents: documents.rows, leads: leads.rows }
  }),
  route('PUT', '/customers/:id', 'staff', async (c) => {
    const old = await findOr404<Customer>(c.db, 'select * from customers where id = $1', c.params[0], 'This customer')
    return update(c.db, 'customers', old.id, customerFields(c.body))
  }),
  route('DELETE', '/customers/:id', 'owner', async (c) => {
    const { rows } = await c.db.query('select 1 from documents where customer_id = $1 limit 1', [c.params[0]])
    if (rows[0]) throw new HttpError(409, 'This customer has quotations or invoices, so the record has to stay.')
    await c.db.query('delete from customers where id = $1', [c.params[0]])
    return {}
  }),
]
