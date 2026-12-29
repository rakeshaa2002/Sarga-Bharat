import { DEFAULT_SETTINGS, GSTIN_PATTERN, STATES, type Settings } from '../shared/crm.js'
import type { Queryable } from './db.js'
import { HttpError, email, flag, route, text, whole } from './http.js'
import { mailReady, sendMail } from './mail.js'

export async function loadSettings(q: Queryable): Promise<Settings> {
  const { rows } = await q.query(`select value from settings where key = 'company'`)
  return { ...DEFAULT_SETTINGS, ...rows[0]?.value }
}

function readSettings(b: Record<string, unknown>): Settings {
  const gstin = text(b, 'gstin', 'GSTIN', { max: 20, required: true }).toUpperCase().replace(/\s/g, '')
  if (!GSTIN_PATTERN.test(gstin) || !STATES[gstin.slice(0, 2)]) throw new HttpError(400, 'A GSTIN has 15 characters, such as 29ABCDE1234F1Z5.', 'gstin')
  const prefix = (key: string, label: string) => {
    const value = text(b, key, label, { max: 12, required: true }).toUpperCase()
    if (!/^[A-Z0-9][A-Z0-9/-]*$/.test(value) || /[/-]$/.test(value)) throw new HttpError(400, 'Use letters, digits, - and / only, ending in a letter or digit.', key)
    return value
  }
  const invoice_prefix = prefix('invoice_prefix', 'An invoice prefix')
  // prefix + "/26-27/0001" has to stay within the 16 characters GST rules allow
  if (invoice_prefix.length > 5) throw new HttpError(400, 'Use 5 characters at most, so invoice numbers stay within the 16 that GST rules allow.', 'invoice_prefix')
  return {
    name: text(b, 'name', 'The company name', { max: 120, required: true }),
    legal_name: text(b, 'legal_name', 'Proprietor', { max: 120 }),
    gstin,
    state_code: gstin.slice(0, 2),
    address: text(b, 'address', 'The address', { max: 400, required: true, lines: true }),
    phone: text(b, 'phone', 'Phone', { max: 40 }),
    email: email(b, 'email', 'The company email', true),
    website: text(b, 'website', 'Website', { max: 120 }),
    bank_name: text(b, 'bank_name', 'Bank', { max: 120 }),
    bank_account_name: text(b, 'bank_account_name', 'Account name', { max: 120 }),
    bank_account: text(b, 'bank_account', 'Account number', { max: 40 }),
    bank_ifsc: text(b, 'bank_ifsc', 'IFSC', { max: 11 }).toUpperCase(),
    bank_branch: text(b, 'bank_branch', 'Branch', { max: 120 }),
    upi: text(b, 'upi', 'UPI ID', { max: 80 }),
    quote_prefix: prefix('quote_prefix', 'A quotation prefix'),
    invoice_prefix,
    quote_valid_days: whole(b, 'quote_valid_days', 'Quotation validity', { min: 1, max: 365 }),
    invoice_due_days: whole(b, 'invoice_due_days', 'Payment period', { min: 0, max: 365 }),
    quote_terms: text(b, 'quote_terms', 'Quotation terms', { max: 5000, lines: true }),
    invoice_terms: text(b, 'invoice_terms', 'Invoice terms', { max: 5000, lines: true }),
    notify_email: email(b, 'notify_email', 'The address for alerts'),
    notify_leads: flag(b, 'notify_leads'),
    daily_summary: flag(b, 'daily_summary'),
  }
}

export const settingsRoutes = [
  route('GET', '/settings', 'staff', async (c) => ({ settings: await loadSettings(c.db), mail_ready: mailReady() })),
  route('PUT', '/settings', 'owner', async (c) => {
    const value = readSettings(c.body)
    await c.db.query(`insert into settings (key, value) values ('company', $1) on conflict (key) do update set value = excluded.value`, [JSON.stringify(value)])
    return { settings: value, mail_ready: mailReady() }
  }),
  route('POST', '/settings/test-mail', 'owner', async (c) => {
    const s = await loadSettings(c.db)
    await sendMail({ to: [c.user.email], subject: `Test email from ${s.name}`, body: `Hello ${c.user.name},\n\nEmail from the CRM is working. Quotations and invoices will be sent from this address.`, fromName: s.name, replyTo: s.email })
    return { to: c.user.email }
  }),
]
