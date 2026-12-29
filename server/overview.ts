import { timingSafeEqual } from 'node:crypto'
import { addDays, formatDate, rupees, today, type Lead } from '../shared/crm.js'
import { sha256, throttle } from './auth.js'
import { HttpError, email, route, text } from './http.js'
import { insert, log } from './leads.js'
import { mailReady, sendMail } from './mail.js'
import { loadSettings } from './settings.js'

const OPEN = `stage not in ('won', 'lost')`

export const overviewRoutes = [
  route('GET', '/dashboard', 'staff', async (c) => {
    const on = today()
    const month = `${on.slice(0, 7)}-01`
    const [stages, followUps, fresh, quotes, money, months, recent, overdue] = await Promise.all([
      c.db.query('select stage, count(*)::int as count, sum(value)::bigint as value from leads group by stage'),
      c.db.query(`select id, name, company, phone, interest, follow_up, stage from leads where ${OPEN} and follow_up <= $1 order by follow_up, id limit 20`, [on]),
      c.db.query(`select id, name, company, interest, source, created_at from leads where stage = 'new' order by created_at desc limit 6`),
      c.db.query(`select count(*)::int as count, coalesce(sum(total), 0)::bigint as total from documents where kind = 'quote' and status = 'sent' and due_date >= $1`, [on]),
      c.db.query(
        `select coalesce(sum(total - paid), 0)::bigint as pending, coalesce(sum(total - paid) filter (where due_date < $1), 0)::bigint as overdue,
                coalesce(sum(total) filter (where issue_date >= $2), 0)::bigint as month from documents where kind = 'invoice' and status = 'issued'`,
        [on, month],
      ),
      c.db.query(
        `select to_char(m, 'YYYY-MM') as month, coalesce(sum(d.taxable), 0)::bigint as total
         from generate_series($1::date - interval '5 months', $1::date, interval '1 month') m
         left join documents d on d.kind = 'invoice' and d.status = 'issued' and date_trunc('month', d.issue_date) = m group by m order by m`,
        [month],
      ),
      c.db.query(
        `select a.id, a.kind, a.body, a.at, a.lead_id, a.document_id, u.name as user_name, l.name as lead_name,
                coalesce(d.party->>'company', nullif(l.company, '')) as company, d.kind as document_kind from activities a
         left join users u on u.id = a.user_id left join leads l on l.id = a.lead_id left join documents d on d.id = a.document_id
         order by a.at desc, a.id desc limit 8`,
      ),
      c.db.query(
        `select id, kind, number, status, issue_date, due_date, party->>'company' as company, total, paid from documents
         where kind = 'invoice' and status = 'issued' and paid < total and due_date < $1 order by due_date limit 6`,
        [on],
      ),
    ])
    return {
      stages: stages.rows, follow_ups: followUps.rows, new_leads: fresh.rows, open_quotes: quotes.rows[0], money: money.rows[0],
      months: months.rows, recent: recent.rows, overdue: overdue.rows, mail_ready: mailReady(),
    }
  }),

  /** The website's enquiry form. */
  route('POST', '/enquiry', 'public', async (c) => {
    // a field people don't see; only automated form fillers complete it
    if (c.body.website) return {}
    await throttle(c.db, { [`enquiry:${c.ip}`]: 6, 'enquiry:all': 60 }, 10)
    const f = {
      name: text(c.body, 'fullName', 'Your name', { max: 120, required: true }),
      company: text(c.body, 'company', 'Company', { max: 160 }),
      email: email(c.body, 'email', 'Email', true),
      phone: text(c.body, 'phone', 'Phone', { max: 40, required: true }),
      interest: text(c.body, 'interest', 'Product or service', { max: 200 }),
      quantity: text(c.body, 'quantity', 'Quantity', { max: 120 }),
      message: text(c.body, 'message', 'Requirement', { max: 5000, required: true, lines: true }),
    }
    const lead = await c.db.tx(async (q) => {
      // pressing the button twice shouldn't make two leads
      const twin = await q.query(`select 1 from leads where email = $1 and message = $2 and created_at > now() - interval '1 hour'`, [f.email, f.message])
      if (twin.rows[0]) return
      const row = await insert<Lead>(q, 'leads', { ...f, source: 'Website', follow_up: addDays(today(), 1) })
      await log(q, null, 'created', 'Enquiry received from the website', { lead_id: row.id })
      return row
    })
    const s = await loadSettings(c.db)
    if (lead && s.notify_leads && s.notify_email && mailReady()) {
      const body = `New enquiry from the website.\n\nName: ${f.name}\nCompany: ${f.company}\nPhone: ${f.phone}\nEmail: ${f.email}\nInterested in: ${f.interest}\nQuantity: ${f.quantity || 'not given'}\n\n${f.message}\n\nOpen it in the CRM: https://sargabharatindustries.com/admin/leads/${lead.id}`
      // the lead is already saved, so a mail problem must not show the visitor an error
      await sendMail({ to: [s.notify_email], replyTo: f.email, subject: `Enquiry: ${f.interest || 'website'}, ${f.company || f.name}`, body, fromName: s.name }).catch(() => {})
    }
    return {}
  }),

  /** Called every morning by Vercel (vercel.json): one email with what needs doing, and only if something does. */
  route('GET', '/cron/daily', 'public', async (c) => {
    const { CRON_SECRET } = process.env
    const given = c.req.headers.authorization ?? ''
    if (!CRON_SECRET || !timingSafeEqual(Buffer.from(sha256(given)), Buffer.from(sha256(`Bearer ${CRON_SECRET}`)))) throw new HttpError(401, 'Not allowed.')
    await c.db.query('delete from sessions where expires_at < now()')
    await c.db.query(`delete from throttle where at < now() - interval '1 day'`)
    const s = await loadSettings(c.db)
    if (!s.daily_summary || !s.notify_email || !mailReady()) return { sent: false }
    const on = today()
    const [leads, invoices, quotes] = await Promise.all([
      c.db.query<Lead>(`select * from leads where ${OPEN} and follow_up <= $1 order by follow_up, id limit 50`, [on]),
      c.db.query(`select number, party->>'company' as company, total - paid as pending, due_date from documents where kind = 'invoice' and status = 'issued' and paid < total and due_date < $1 order by due_date limit 50`, [on]),
      c.db.query(`select number, party->>'company' as company, total, due_date from documents where kind = 'quote' and status = 'sent' and due_date between $1 and $2 order by due_date limit 50`, [on, addDays(on, 3)]),
    ])
    const sections = [
      leads.rows.length && `Follow up today (${leads.rows.length})\n${leads.rows.map((l) => `- ${l.name}${l.company ? `, ${l.company}` : ''}: ${l.phone || l.email}${l.interest ? ` (${l.interest})` : ''}`).join('\n')}`,
      invoices.rows.length && `Overdue invoices (${invoices.rows.length})\n${invoices.rows.map((d) => `- ${d.number}, ${d.company}: ₹${rupees(d.pending)}, due ${formatDate(d.due_date)}`).join('\n')}`,
      quotes.rows.length && `Quotations about to expire (${quotes.rows.length})\n${quotes.rows.map((d) => `- ${d.number}, ${d.company}: ₹${rupees(d.total)}, valid until ${formatDate(d.due_date)}`).join('\n')}`,
    ].filter(Boolean)
    if (!sections.length) return { sent: false }
    await sendMail({ to: [s.notify_email], subject: `Today: ${leads.rows.length} follow-ups, ${invoices.rows.length} overdue invoices`, body: `${sections.join('\n\n')}\n\nhttps://sargabharatindustries.com/admin`, fromName: s.name })
    return { sent: true }
  }),
]
