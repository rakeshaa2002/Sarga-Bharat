/*
 * CRM rules shared by the server (server/) and the admin screens (src/admin/): record types, GST and money
 * arithmetic, financial years and GSTIN checks. Money is always a whole number of paise.
 */

export const STAGES = [
  { id: 'new', label: 'New' },
  { id: 'contacted', label: 'Contacted' },
  { id: 'quoted', label: 'Quotation sent' },
  { id: 'negotiation', label: 'Negotiation' },
  { id: 'won', label: 'Won' },
  { id: 'lost', label: 'Lost' },
] as const
export type Stage = (typeof STAGES)[number]['id']

export const SOURCES = ['Website', 'Phone call', 'WhatsApp', 'Email', 'Walk-in', 'Referral', 'IndiaMART', 'Exhibition', 'Other'] as const
export const ACTIVITY_KINDS = ['note', 'call', 'whatsapp', 'email', 'meeting'] as const
export const UNITS = ['Nos', 'Set', 'Pair', 'Mtr', 'Kg', 'Box', 'Pkt', 'Ltr', 'Job', 'Hrs'] as const
export const PAYMENT_METHODS = ['Bank transfer', 'UPI', 'Cheque', 'Cash', 'Other'] as const

/** GST state codes, as in the first two digits of a GSTIN. */
export const STATES: Record<string, string> = {
  '01': 'Jammu and Kashmir', '02': 'Himachal Pradesh', '03': 'Punjab', '04': 'Chandigarh', '05': 'Uttarakhand',
  '06': 'Haryana', '07': 'Delhi', '08': 'Rajasthan', '09': 'Uttar Pradesh', '10': 'Bihar', '11': 'Sikkim',
  '12': 'Arunachal Pradesh', '13': 'Nagaland', '14': 'Manipur', '15': 'Mizoram', '16': 'Tripura', '17': 'Meghalaya',
  '18': 'Assam', '19': 'West Bengal', '20': 'Jharkhand', '21': 'Odisha', '22': 'Chhattisgarh', '23': 'Madhya Pradesh',
  '24': 'Gujarat', '26': 'Dadra and Nagar Haveli and Daman and Diu', '27': 'Maharashtra', '29': 'Karnataka', '30': 'Goa',
  '31': 'Lakshadweep', '32': 'Kerala', '33': 'Tamil Nadu', '34': 'Puducherry', '35': 'Andaman and Nicobar Islands',
  '36': 'Telangana', '37': 'Andhra Pradesh', '38': 'Ladakh', '97': 'Other Territory',
}

export interface User {
  id: number
  name: string
  email: string
  role: 'owner' | 'staff'
  active: boolean
}

export interface Lead {
  id: number
  name: string
  company: string
  email: string
  phone: string
  interest: string
  quantity: string
  message: string
  source: string
  stage: Stage
  lost_reason: string
  owner_id: number | null
  owner_name?: string | null
  /** YYYY-MM-DD */
  follow_up: string | null
  /** expected order value, paise */
  value: number
  customer_id: number | null
  created_at: string
  updated_at: string
}

export interface Customer {
  id: number
  company: string
  contact: string
  email: string
  phone: string
  gstin: string
  address: string
  city: string
  pincode: string
  state_code: string
  ship_to: string
  notes: string
  created_at: string
}

export interface Item {
  id: number
  name: string
  part_no: string
  brand: string
  hsn: string
  unit: string
  rate: number
  gst: number
}

export interface Line {
  description: string
  part_no: string
  hsn: string
  qty: number
  unit: string
  /** paise per unit, before discount and tax */
  rate: number
  /** percent */
  discount: number
  /** percent */
  gst: number
}

/** The customer as printed on a document; kept with it, so later edits to the customer don't change old papers. */
export type Party = Pick<Customer, 'company' | 'contact' | 'email' | 'phone' | 'gstin' | 'address' | 'city' | 'pincode' | 'state_code' | 'ship_to'>

export type DocKind = 'quote' | 'invoice'
export type DocStatus = 'draft' | 'sent' | 'accepted' | 'rejected' | 'issued' | 'cancelled'

export interface CrmDocument {
  id: number
  kind: DocKind
  /** null for an invoice that hasn't been issued */
  number: string | null
  status: DocStatus
  issue_date: string
  /** quotation: valid until; invoice: payment due */
  due_date: string
  customer_id: number
  lead_id: number | null
  quote_id: number | null
  party: Party
  lines: Line[]
  place_of_supply: string
  po_no: string
  po_date: string | null
  transport: string
  terms: string
  notes: string
  cancel_reason: string
  taxable: number
  tax: number
  total: number
  paid: number
  sent_at: string | null
  created_at: string
}

export interface Payment {
  id: number
  document_id: number
  amount: number
  paid_on: string
  method: string
  reference: string
}

export interface Activity {
  id: number
  kind: string
  body: string
  user_name: string | null
  lead_id: number | null
  document_id: number | null
  at: string
  lead_name?: string | null
}

export interface Settings {
  name: string
  legal_name: string
  gstin: string
  address: string
  phone: string
  email: string
  website: string
  state_code: string
  bank_name: string
  bank_account_name: string
  bank_account: string
  bank_ifsc: string
  bank_branch: string
  upi: string
  quote_prefix: string
  invoice_prefix: string
  quote_valid_days: number
  invoice_due_days: number
  quote_terms: string
  invoice_terms: string
  /** where enquiry alerts and the morning summary go */
  notify_email: string
  notify_leads: boolean
  daily_summary: boolean
}

/** Starting values, matching src/data/company.ts and the GST certificate. Edited under Settings afterwards. */
export const DEFAULT_SETTINGS: Settings = {
  name: 'Sarga Bharat Industries',
  legal_name: 'E Ramanna',
  gstin: '29IJRPR9988G1ZN',
  address: 'No. 20/2, V Revanna Building, Tumkur Road, Renuka Devi Temple\nChikkabidrakallu, Nagasandra, Bengaluru 560073, Karnataka',
  phone: '+91 63623 81374',
  email: 'sargabharatindustries@gmail.com',
  website: 'sargabharatindustries.com',
  state_code: '29',
  bank_name: '',
  bank_account_name: '',
  bank_account: '',
  bank_ifsc: '',
  bank_branch: '',
  upi: '',
  quote_prefix: 'SBI/Q',
  invoice_prefix: 'SBI',
  quote_valid_days: 15,
  invoice_due_days: 30,
  quote_terms:
    'Prices are in Indian Rupees; GST is charged as shown.\nDelivery: subject to stock at the time of order.\nPayment: as agreed on order confirmation.',
  invoice_terms: 'Please quote the invoice number with your payment.\nSubject to Bengaluru jurisdiction.',
  notify_email: 'sargabharatindustries@gmail.com',
  notify_leads: true,
  daily_summary: true,
}

/* ---------- money and tax ---------- */

const roundDiv = (n: bigint, d: bigint) => Number((n + d / 2n) / d)

export interface LineTotals {
  taxable: number
  cgst: number
  sgst: number
  igst: number
  total: number
}
export interface TaxRow extends LineTotals {
  hsn: string
  gst: number
}
export interface Totals {
  lines: LineTotals[]
  /** by HSN code and rate, as GST invoices list them */
  summary: TaxRow[]
  /** before discount */
  gross: number
  discount: number
  taxable: number
  cgst: number
  sgst: number
  igst: number
  tax: number
  round_off: number
  /** whole rupees, in paise */
  total: number
}

/** Quantities keep 3 decimals and percentages 2; amounts are non-negative. Worked in whole numbers, so nothing drifts. */
export function computeTotals(lines: Line[], interState: boolean): Totals {
  const out: Totals = { lines: [], summary: [], gross: 0, discount: 0, taxable: 0, cgst: 0, sgst: 0, igst: 0, tax: 0, round_off: 0, total: 0 }
  for (const l of lines) {
    const amount = BigInt(Math.round((l.qty || 0) * 1000)) * BigInt(Math.round(l.rate || 0))
    const keep = BigInt(10000 - Math.round((l.discount || 0) * 100))
    const rate = BigInt(Math.round((l.gst || 0) * 100))
    const gross = roundDiv(amount, 1000n)
    const taxable = roundDiv(amount * keep, 10000000n)
    const half = interState ? 0 : roundDiv(BigInt(taxable) * rate, 20000n)
    const igst = interState ? roundDiv(BigInt(taxable) * rate, 10000n) : 0
    const t = { taxable, cgst: half, sgst: half, igst, total: taxable + half * 2 + igst }
    out.lines.push(t)
    out.gross += gross
    let row = out.summary.find((r) => r.hsn === l.hsn && r.gst === l.gst)
    if (!row) out.summary.push((row = { hsn: l.hsn, gst: l.gst, taxable: 0, cgst: 0, sgst: 0, igst: 0, total: 0 }))
    for (const k of ['taxable', 'cgst', 'sgst', 'igst', 'total'] as const) row[k] += t[k]
    for (const k of ['taxable', 'cgst', 'sgst', 'igst'] as const) out[k] += t[k]
  }
  out.discount = out.gross - out.taxable
  out.tax = out.cgst + out.sgst + out.igst
  const exact = out.taxable + out.tax
  out.total = Math.round(exact / 100) * 100
  out.round_off = out.total - exact
  return out
}

/** 12345678 paise -> "1,23,456.78" */
export function rupees(paise: number): string {
  const sign = paise < 0 ? '-' : ''
  const abs = Math.abs(Math.round(paise))
  const whole = String(Math.floor(abs / 100))
  const head = whole.slice(0, -3).replace(/\B(?=(\d\d)+$)/g, ',')
  return `${sign}${head ? `${head},` : ''}${whole.slice(-3)}.${String(abs % 100).padStart(2, '0')}`
}
/** "₹1,23,457" without paise, for lists and tiles */
export const rupeesShort = (paise: number) => `₹${rupees(Math.round(paise / 100) * 100).slice(0, -3)}`

const ONES = 'Zero One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen'.split(' ')
const TENS = '  Twenty Thirty Forty Fifty Sixty Seventy Eighty Ninety'.split(' ')
function words(n: number): string {
  if (n < 20) return ONES[n]
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ` ${ONES[n % 10]}` : '')
  for (const [size, name] of [[10000000, 'Crore'], [100000, 'Lakh'], [1000, 'Thousand'], [100, 'Hundred']] as const) {
    if (n >= size) return `${words(Math.floor(n / size))} ${name}${n % size ? ` ${words(n % size)}` : ''}`
  }
  return ''
}
export function amountInWords(paise: number): string {
  const p = Math.round(paise)
  return `Rupees ${words(Math.floor(p / 100))}${p % 100 ? ` and ${words(p % 100)} Paise` : ''} Only`
}

/* ---------- dates ---------- */

/** Today in India, YYYY-MM-DD, whatever the clock of the machine is set to. */
export const today = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10)
export const addDays = (date: string, days: number) => new Date(Date.parse(`${date}T00:00:00Z`) + days * 86400e3).toISOString().slice(0, 10)
/** "2026-12-29" -> "26-27" (April to March) */
export function financialYear(date: string): string {
  const start = Number(date.slice(0, 4)) - (Number(date.slice(5, 7)) < 4 ? 1 : 0)
  return `${String(start).slice(2)}-${String(start + 1).slice(2)}`
}
const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
/** "2026-12-29" -> "29 Dec 2026" */
export const formatDate = (date: string | null) => (date ? `${Number(date.slice(8, 10))} ${MONTHS[Number(date.slice(5, 7)) - 1]} ${date.slice(0, 4)}` : '')

/* ---------- GSTIN ---------- */

export const GSTIN_PATTERN = /^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/
/** Checks the last character of a GSTIN, which catches most typing mistakes. */
export function gstinCheckOk(gstin: string): boolean {
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  let sum = 0
  for (let i = 0; i < 14; i++) {
    const p = chars.indexOf(gstin[i]) * (i % 2 ? 2 : 1)
    sum += Math.floor(p / 36) + (p % 36)
  }
  return chars[(36 - (sum % 36)) % 36] === gstin[14]
}

/* ---------- documents ---------- */

/** What a document's status amounts to today: a sent quotation can have expired, an issued invoice can be overdue. */
export function docState(d: Pick<CrmDocument, 'kind' | 'status' | 'due_date' | 'total' | 'paid'>, on = today()) {
  if (d.kind === 'quote') {
    if (d.status === 'sent' && d.due_date < on) return { id: 'expired', label: 'Expired' }
    return { id: d.status, label: { draft: 'Draft', sent: 'Sent', accepted: 'Accepted', rejected: 'Declined', issued: '', cancelled: 'Cancelled' }[d.status] }
  }
  if (d.status === 'draft') return { id: 'draft', label: 'Draft' }
  if (d.status === 'cancelled') return { id: 'cancelled', label: 'Cancelled' }
  if (d.paid >= d.total) return { id: 'paid', label: 'Paid' }
  if (d.due_date < on) return { id: 'overdue', label: 'Overdue' }
  return d.paid > 0 ? { id: 'part', label: 'Part paid' } : { id: 'unpaid', label: 'Unpaid' }
}

export const DOC_NAME: Record<DocKind, string> = { quote: 'Quotation', invoice: 'Tax Invoice' }

/** First draft of the covering email; it can be edited before sending. */
export function defaultMail(d: CrmDocument, s: Settings, reminder = false): { subject: string; body: string } {
  const hello = `Dear ${d.party.contact || d.party.company || 'Sir/Madam'},`
  const sign = `Regards,\n${s.name}\n${s.phone}\n${s.website}`
  const amount = `₹${rupees(d.total)}`
  if (d.kind === 'quote')
    return {
      subject: `Quotation ${d.number} from ${s.name}`,
      body: `${hello}\n\nThank you for your enquiry. Please find attached our quotation ${d.number} for ${amount}, including GST. It is valid until ${formatDate(d.due_date)}.\n\nTo go ahead, reply to this email with your purchase order. If you need a different size, quantity or make, tell us and we will revise it.\n\n${sign}`,
    }
  if (reminder)
    return {
      subject: `Payment reminder: invoice ${d.number}`,
      body: `${hello}\n\nThis is a reminder that ₹${rupees(d.total - d.paid)} is pending on our invoice ${d.number} dated ${formatDate(d.issue_date)}, which was due on ${formatDate(d.due_date)}. A copy is attached.\n\nIf you have already paid, please share the transaction reference and ignore this message.\n\n${sign}`,
    }
  return {
    subject: `Invoice ${d.number} from ${s.name}`,
    body: `${hello}\n\nPlease find attached our tax invoice ${d.number} dated ${formatDate(d.issue_date)} for ${amount}. Payment is due by ${formatDate(d.due_date)}.\n\nOur bank details are on the invoice. Please mention the invoice number with your payment.\n\n${sign}`,
  }
}
