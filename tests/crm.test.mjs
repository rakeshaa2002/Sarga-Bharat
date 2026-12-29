// End-to-end checks of the CRM API on an in-memory Postgres: `npm test`
import assert from 'node:assert/strict'
import http from 'node:http'
import { after, before, test } from 'node:test'
import { createServer } from 'vite'

let vite, server, base, dev, shared
const jar = {}

async function call(method, path, body, { as = 'owner', headers = {}, raw = false } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { ...(method === 'GET' ? {} : { 'content-type': 'application/json' }), ...(jar[as] ? { cookie: jar[as] } : {}), ...headers },
    body: method === 'GET' ? undefined : JSON.stringify(body ?? {}),
  })
  const cookie = res.headers.get('set-cookie')
  if (cookie) jar[as] = cookie.split(';')[0]
  if (raw) return res
  return { status: res.status, ...(await res.json()) }
}
const ok = async (...a) => {
  const r = await call(...a)
  assert.equal(r.status, 200, JSON.stringify(r))
  return r
}
const line = (o = {}) => ({ description: 'Deep groove ball bearing 6205', part_no: '6205', hsn: '8482', qty: 10, unit: 'Nos', rate: 25050, discount: 0, gst: 18, ...o })
const customer = (o = {}) => ({ company: 'Kaveri Pumps', contact: 'Asha', email: 'asha@kaveri.test', phone: '9876543210', gstin: '', address: '12 Industrial Estate', city: 'Bengaluru', pincode: '560058', state_code: '29', ...o })

before(async () => {
  Object.assign(process.env, { NODE_ENV: 'development', ADMIN_EMAIL: 'Owner@Example.test', ADMIN_PASSWORD: 'correct-horse-9', CRON_SECRET: 'cron-secret' })
  for (const k of ['DATABASE_URL', 'POSTGRES_URL', 'SMTP_USER', 'SMTP_PASS']) delete process.env[k]
  vite = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } })
  dev = await vite.ssrLoadModule('/server/dev.ts')
  shared = await vite.ssrLoadModule('/shared/crm.ts')
  await dev.useLocalServices()
  const app = await vite.ssrLoadModule('/server/app.ts')
  server = http.createServer(app.handle).listen(0)
  base = `http://localhost:${server.address().port}/api`
  await ok('POST', '/login', { email: 'owner@example.test', password: 'correct-horse-9' })
})
after(async () => {
  server?.close()
  await vite?.close()
})

test('GST arithmetic, rounding and wording', () => {
  const t = shared.computeTotals([line({ qty: 3, rate: 33333, discount: 7.5 })], false)
  assert.equal(t.gross, 99999)
  assert.equal(t.taxable, 92499)
  assert.equal(t.cgst, 8325)
  assert.equal(t.sgst, 8325)
  assert.equal(t.total % 100, 0)
  assert.equal(t.taxable + t.tax + t.round_off, t.total)
  const i = shared.computeTotals([line(), line({ gst: 5, hsn: '4010' })], true)
  assert.equal(i.igst, 45090 + 12525)
  assert.equal(i.cgst, 0)
  assert.equal(i.summary.length, 2)
  // far beyond what floating point multiplication keeps exact
  assert.equal(shared.computeTotals([line({ qty: 9999999.999, rate: 99999999, gst: 18 })], true).taxable, 999999989900000)
  assert.equal(shared.rupees(1234567890), '1,23,45,678.90')
  assert.equal(shared.rupees(-5), '-0.05')
  assert.equal(shared.rupees(100000), '1,000.00')
  assert.equal(shared.amountInWords(12345600), 'Rupees One Lakh Twenty Three Thousand Four Hundred Fifty Six Only')
  assert.equal(shared.amountInWords(10050), 'Rupees One Hundred and Fifty Paise Only')
  assert.equal(shared.financialYear('2027-03-31'), '26-27')
  assert.equal(shared.financialYear('2027-04-01'), '27-28')
  assert.ok(shared.gstinCheckOk('29IJRPR9988G1ZN'))
  assert.ok(!shared.gstinCheckOk('29IJRPR9989G1ZN'))
})

test('nothing is readable without signing in', async () => {
  for (const path of ['/me', '/dashboard', '/leads', '/leads.csv', '/leads/1', '/customers', '/documents', '/documents/1', '/documents/1/pdf', '/invoices.csv', '/items', '/settings']) {
    assert.equal((await call('GET', path, null, { as: 'nobody' })).status, 401, path)
  }
  for (const [m, path] of [['POST', '/leads'], ['PUT', '/settings'], ['POST', '/documents'], ['POST', '/users'], ['DELETE', '/leads/1'], ['POST', '/documents/1/send']]) {
    assert.equal((await call(m, path, {}, { as: 'nobody' })).status, 401, path)
  }
  assert.equal((await call('GET', '/nothing')).status, 404)
  assert.equal((await call('POST', '/login', { email: 'owner@example.test', password: 'wrong' }, { as: 'nobody' })).status, 401)
  assert.equal((await call('POST', '/leads', {}, { headers: { 'sec-fetch-site': 'cross-site' } })).status, 403)
  assert.equal((await call('POST', '/leads', {}, { headers: { 'content-type': 'text/plain' } })).status, 403)
})

test('repeated wrong passwords are stopped', async () => {
  let last
  for (let i = 0; i < 9; i++) last = await call('POST', '/login', { email: 'target@example.test', password: 'x' }, { as: 'nobody' })
  assert.equal(last.status, 429)
})

test('website enquiry becomes a lead and alerts the office', async () => {
  const enquiry = { fullName: 'Ravi Kumar', company: 'Hosur Gears', email: 'ravi@hosur.test', phone: '+91 98765 43210', interest: 'Timing Belts', quantity: '40', message: 'Need HTD 8M belts.\nSample attached <b>later</b>' }
  const n = dev.outbox.length
  await ok('POST', '/enquiry', enquiry, { as: 'nobody' })
  await ok('POST', '/enquiry', enquiry, { as: 'nobody' }) // a double click
  await ok('POST', '/enquiry', { ...enquiry, message: 'spam', website: 'http://spam' }, { as: 'nobody' })
  const { rows } = await ok('GET', '/leads?q=hosur')
  assert.equal(rows.length, 1)
  assert.equal(rows[0].source, 'Website')
  assert.equal(rows[0].stage, 'new')
  assert.equal(dev.outbox.length, n + 1)
  assert.match(dev.outbox.at(-1).text, /HTD 8M/)
  assert.equal((await call('POST', '/enquiry', { ...enquiry, email: 'bad' }, { as: 'nobody' })).status, 400)
  let last
  for (let i = 0; i < 8; i++) last = await call('POST', '/enquiry', { ...enquiry, message: `m${i}` }, { as: 'nobody' })
  assert.equal(last.status, 429)
})

test('lead to quotation to paid invoice', async () => {
  const lead = await ok('POST', '/leads', { name: 'Asha', company: 'Kaveri Pumps', phone: '9876543210', email: 'asha@kaveri.test', source: 'Phone call', value: 500000 })
  await ok('POST', `/leads/${lead.id}/activities`, { kind: 'call', body: 'Wants 6205 and 6305', follow_up: '2030-01-05' })
  let view = await ok('GET', `/leads/${lead.id}`)
  assert.equal(view.lead.stage, 'contacted')
  assert.equal(view.lead.follow_up, '2030-01-05')

  const c = await ok('POST', `/leads/${lead.id}/customer`)
  assert.equal((await ok('POST', `/leads/${lead.id}/customer`)).id, c.id)
  await ok('PUT', `/customers/${c.id}`, customer())

  const doc = { kind: 'quote', customer_id: c.id, lead_id: lead.id, issue_date: shared.today(), due_date: shared.addDays(shared.today(), 15), lines: [line(), line({ description: 'Ø25 shaft ±0.01', hsn: '8483', discount: 10 })], terms: 'Ex stock' }
  assert.match((await call('POST', '/documents', { ...doc, lines: [line({ qty: 0 })] })).error, /Item 1/)
  const quote = await ok('POST', '/documents', doc)
  let q = await ok('GET', `/documents/${quote.id}`)
  assert.equal(q.document.number, `SBI/Q/${shared.financialYear(shared.today())}/0001`)
  assert.equal(q.document.taxable, 250500 + 225450)

  await ok('POST', `/documents/${quote.id}/send`, { to: 'asha@kaveri.test, buyer@kaveri.test', cc: '', subject: 'Quotation', body: 'Hello' })
  const sent = dev.outbox.at(-1)
  assert.deepEqual(sent.to, ['asha@kaveri.test', 'buyer@kaveri.test'])
  assert.equal(sent.attachments[0].content.subarray(0, 5).toString(), '%PDF-')
  q = await ok('GET', `/documents/${quote.id}`)
  assert.equal(q.document.status, 'sent')
  view = await ok('GET', `/leads/${lead.id}`)
  assert.equal(view.lead.stage, 'quoted')

  // changing a sent quotation makes it a draft again
  await ok('PUT', `/documents/${quote.id}`, { ...doc, lines: [line()] })
  assert.equal((await ok('GET', `/documents/${quote.id}`)).document.status, 'draft')

  const inv = await ok('POST', `/documents/${quote.id}/invoice`)
  view = await ok('GET', `/leads/${lead.id}`)
  assert.equal(view.lead.stage, 'won')
  assert.equal((await call('POST', `/documents/${inv.id}/send`, { to: 'a@b.test', subject: 's', body: 'b' })).status, 409)
  assert.equal((await call('POST', `/documents/${inv.id}/payments`, { amount: 100, paid_on: shared.today(), method: 'UPI' })).status, 409)
  const issued = await ok('POST', `/documents/${inv.id}/issue`)
  assert.equal(issued.number, `SBI/${shared.financialYear(shared.today())}/0001`)
  assert.ok(issued.number.length <= 16)
  assert.equal((await call('POST', `/documents/${inv.id}/issue`)).status, 409)
  assert.equal((await call('PUT', `/documents/${inv.id}`, { ...doc, kind: 'invoice' })).status, 409)
  assert.equal((await call('DELETE', `/documents/${inv.id}`)).status, 409)

  const total = (await ok('GET', `/documents/${inv.id}`)).document.total
  assert.equal(total, 295600)
  assert.equal((await call('POST', `/documents/${inv.id}/payments`, { amount: total + 1, paid_on: shared.today(), method: 'UPI' })).status, 400)
  await ok('POST', `/documents/${inv.id}/payments`, { amount: 100000, paid_on: shared.today(), method: 'UPI', reference: 'T1' })
  assert.equal((await call('POST', `/documents/${inv.id}/cancel`, { reason: 'x' })).status, 409)
  await ok('POST', `/documents/${inv.id}/payments`, { amount: total - 100000, paid_on: shared.today(), method: 'Cheque' })
  const paid = await ok('GET', `/documents/${inv.id}`)
  assert.equal(paid.document.paid, total)
  assert.equal(shared.docState(paid.document).id, 'paid')
  assert.equal(paid.payments.length, 2)

  // later changes to the customer leave issued papers alone
  await ok('PUT', `/customers/${c.id}`, customer({ company: 'Renamed Ltd' }))
  assert.equal((await ok('GET', `/documents/${inv.id}`)).document.party.company, 'Kaveri Pumps')
  assert.equal((await call('DELETE', `/customers/${c.id}`)).status, 409)
})

test('invoice numbers have no gaps, even when issued together', async () => {
  const c = await ok('POST', '/customers', customer({ company: 'Gap Test', state_code: '33' }))
  const make = () => ok('POST', '/documents', { kind: 'invoice', customer_id: c.id, issue_date: shared.today(), due_date: shared.today(), lines: [line()] })
  const ids = (await Promise.all(Array.from({ length: 6 }, make))).map((d) => d.id)
  const bad = await ok('POST', '/documents', { kind: 'invoice', customer_id: c.id, issue_date: shared.today(), due_date: shared.today(), lines: [line({ hsn: '' })] })
  assert.match((await call('POST', `/documents/${bad.id}/issue`)).error, /HSN/)
  await ok('DELETE', `/documents/${ids.pop()}`)
  const numbers = (await Promise.all(ids.map((id) => ok('POST', `/documents/${id}/issue`)))).map((r) => Number(r.number.slice(-4)))
  numbers.sort((a, b) => a - b)
  assert.deepEqual(numbers, numbers.map((_, i) => numbers[0] + i))
  // Tamil Nadu customer: IGST
  const d = (await ok('GET', `/documents/${ids[0]}`)).document
  assert.equal(shared.computeTotals(d.lines, d.place_of_supply !== '29').igst, d.tax)
  await ok('POST', `/documents/${ids[0]}/cancel`, { reason: 'Wrong item' })
  const res = await call('GET', '/invoices.csv', null, { raw: true })
  const text = await res.text()
  assert.match(text, /Cancelled/)
  assert.match(text, /33-Tamil Nadu/)
})

test('private links open one document and can be turned off', async () => {
  const c = await ok('POST', '/customers', customer({ company: 'Link Test' }))
  const d = await ok('POST', '/documents', { kind: 'quote', customer_id: c.id, issue_date: shared.today(), due_date: shared.today(), lines: [line()] })
  const { path } = await ok('POST', `/documents/${d.id}/share`)
  const open = () => call('GET', path.replace('/api', ''), null, { as: 'nobody', raw: true })
  const res = await open()
  assert.equal(res.headers.get('content-type'), 'application/pdf')
  assert.equal(res.headers.get('x-robots-tag'), 'noindex')
  await ok('DELETE', `/documents/${d.id}/share`)
  assert.equal((await open()).status, 404)
})

test('staff cannot do what is kept for owners', async () => {
  await ok('POST', '/users', { name: 'Staff', email: 'staff@example.test', password: 'staff-password', role: 'staff' })
  await ok('POST', '/login', { email: 'staff@example.test', password: 'staff-password' }, { as: 'staff' })
  await ok('GET', '/leads', null, { as: 'staff' })
  for (const [m, path] of [['PUT', '/settings'], ['POST', '/users'], ['PATCH', '/users/1'], ['DELETE', '/leads/1'], ['DELETE', '/customers/1'], ['POST', '/documents/1/cancel'], ['DELETE', '/documents/1/payments/1']]) {
    assert.equal((await call(m, path, {}, { as: 'staff' })).status, 403, path)
  }
  const { people } = await ok('GET', '/me')
  assert.ok(people.every((p) => !('password_hash' in p)))
  const staff = people.find((p) => p.email === 'staff@example.test')
  await ok('PATCH', `/users/${staff.id}`, { active: false })
  assert.equal((await call('GET', '/leads', null, { as: 'staff' })).status, 401)
  assert.equal((await call('PATCH', `/users/${people.find((p) => p.role === 'owner').id}`, { role: 'staff' })).status, 409)
})

test('a forgotten password can be replaced once', async () => {
  await ok('POST', '/users', { name: 'Forgetful', email: 'forget@example.test', password: 'first-password', role: 'staff' })
  await ok('POST', '/forgot', { email: 'unknown@example.test' }, { as: 'nobody' })
  await ok('POST', '/forgot', { email: 'forget@example.test' }, { as: 'nobody' })
  const token = dev.outbox.at(-1).text.match(/reset#([\w-]+)/)[1]
  assert.equal((await call('GET', '/leads', null, { as: 'nobody', headers: { cookie: `crm_session=${token}` } })).status, 401)
  assert.equal((await call('POST', '/reset', { token, password: 'short' }, { as: 'nobody' })).status, 400)
  await ok('POST', '/reset', { token, password: 'second-password' }, { as: 'nobody' })
  assert.equal((await call('POST', '/reset', { token, password: 'third-password' }, { as: 'nobody' })).status, 400)
  await ok('POST', '/login', { email: 'forget@example.test', password: 'second-password' }, { as: 'x' })
})

test('settings, items, search and the morning summary', async () => {
  const { settings } = await ok('GET', '/settings')
  await ok('PUT', '/settings', { ...settings, bank_account: '00112233', bank_ifsc: 'sbin0001234' })
  assert.equal((await ok('GET', '/settings')).settings.bank_ifsc, 'SBIN0001234')
  assert.equal((await call('PUT', '/settings', { ...settings, invoice_prefix: 'TOOLONG' })).field, 'invoice_prefix')
  await ok('POST', '/items', { name: 'Bearing 6205', hsn: '8482', rate: 25050, gst: 18 })
  assert.equal((await call('POST', '/items', { name: 'x', hsn: '84' })).status, 400)
  assert.equal((await ok('GET', `/leads?q=${encodeURIComponent('%')}`)).rows.length, 0)
  assert.ok((await ok('GET', '/dashboard')).months.length === 6)

  await ok('POST', '/leads', { name: '=HYPERLINK("x")', phone: '+91 1', source: 'Other', follow_up: shared.today() })
  const csv = await (await call('GET', '/leads.csv', null, { raw: true })).text()
  assert.match(csv, /"'=HYPERLINK/)
  assert.equal((await call('GET', '/cron/daily', null, { as: 'nobody' })).status, 401)
  const n = dev.outbox.length
  await ok('GET', '/cron/daily', null, { as: 'nobody', headers: { authorization: 'Bearer cron-secret' } })
  assert.match(dev.outbox[n].text, /Follow up today/)
})
