import { BookmarkPlus, Plus, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { STATES, UNITS, addDays, computeTotals, rupees, today, type CrmDocument, type Customer, type DocKind, type Item, type Lead, type Settings } from '../../../shared/crm'
import { api, asError, notify, useAction, useLoad } from '../api'
import { CustomerDialog, StateOptions } from '../CustomerDialog'
import { blankLine, findNbc, fromItem, isBlank, readLine, roughLine, toDraft, type DraftLine } from '../lines'
import { Suggest } from '../Suggest'
import { Area, Button, Field, FormError, Input, Page, Panel, Pending, Select } from '../ui'

interface Start {
  settings: Settings
  document?: CrmDocument
  customer?: Customer
  lead?: Lead
}

/** Loads what the form starts from: the document being changed, or the customer and lead a new one is for. */
export function DocumentEdit({ kind }: { kind: DocKind }) {
  const { id } = useParams()
  const [params] = useSearchParams()
  const customerId = params.get('customer')
  const leadId = params.get('lead')
  const [start, setStart] = useState<Start>()
  const [error, setError] = useState<ReturnType<typeof asError>>()
  const [turn, setTurn] = useState(0)
  useEffect(() => {
    let current = true
    const load = async (): Promise<Start> => {
      const [{ settings }, saved, lead] = await Promise.all([
        api<{ settings: Settings }>('GET', '/settings'),
        id ? api<{ document: CrmDocument }>('GET', `/documents/${id}`) : undefined,
        leadId ? api<{ lead: Lead }>('GET', `/leads/${leadId}`) : undefined,
      ])
      const from = saved?.document.customer_id ?? customerId
      const customer = from ? (await api<{ customer: Customer }>('GET', `/customers/${from}`)).customer : undefined
      return { settings, document: saved?.document, customer, lead: lead?.lead }
    }
    load().then(
      (s) => current && setStart(s),
      (e) => current && setError(asError(e)),
    )
    return () => {
      current = false
    }
  }, [id, customerId, leadId, turn])
  if (!start) {
    return (
      <Pending
        error={error}
        retry={() => {
          setError(undefined)
          setTurn((t) => t + 1)
        }}
      />
    )
  }
  return <Editor kind={kind} {...start} />
}

const FIELDS = ['customer_id', 'issue_date', 'due_date', 'place_of_supply', 'po_no', 'po_date', 'transport']

function Editor({ kind, settings, document: doc, customer: firstCustomer, lead }: Start & { kind: DocKind }) {
  const navigate = useNavigate()
  const invoice = kind === 'invoice'
  const [customer, setCustomer] = useState(firstCustomer)
  const [customerText, setCustomerText] = useState(firstCustomer?.company ?? '')
  const [dialog, setDialog] = useState<'add' | 'edit' | null>(null)
  const days = invoice ? settings.invoice_due_days : settings.quote_valid_days
  const [v, setV] = useState({
    issue_date: doc?.issue_date ?? today(),
    due_date: doc?.due_date ?? addDays(today(), days),
    place_of_supply: doc?.place_of_supply ?? firstCustomer?.state_code ?? '',
    po_no: doc?.po_no ?? '',
    po_date: doc?.po_date ?? '',
    transport: doc?.transport ?? '',
    terms: doc?.terms ?? (invoice ? settings.invoice_terms : settings.quote_terms),
    notes: doc?.notes ?? '',
  })
  const [lines, setLines] = useState<DraftLine[]>(() => {
    if (doc) return doc.lines.map(toDraft)
    const quantity = lead?.quantity.match(/^\s*(\d+)\s*(nos|pcs|pieces|units)?\.?\s*$/i)?.[1]
    return [{ ...blankLine(), description: lead?.interest ?? '', ...(quantity && { qty: quantity }) }]
  })
  const { data: list, reload: reloadItems } = useLoad<{ rows: Item[] }>('/items')
  const { busy, error, run } = useAction()

  // leaving with unsaved work asks first
  const changed = useRef(false)
  useEffect(() => {
    const ask = (e: BeforeUnloadEvent) => changed.current && e.preventDefault()
    window.addEventListener('beforeunload', ask)
    return () => window.removeEventListener('beforeunload', ask)
  }, [])
  const set = (change: Partial<typeof v>) => {
    changed.current = true
    setV((old) => ({ ...old, ...change }))
  }
  const setLine = (key: number, change: Partial<DraftLine>) => {
    changed.current = true
    setLines((all) => all.map((l) => (l.key === key ? { ...l, ...change } : l)))
  }
  const choose = (c: Customer) => {
    setCustomer(c)
    setCustomerText(c.company)
    set({ place_of_supply: c.state_code || v.place_of_supply })
  }

  const interState = Boolean(v.place_of_supply) && v.place_of_supply !== settings.state_code
  const totals = useMemo(() => computeTotals(lines.map(roughLine), interState), [lines, interState])
  const at = (f: string) => (error?.field === f ? error.message : undefined)

  const suggestItems = async (query: string) => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    const saved = (list?.rows ?? []).filter((i) => words.every((w) => `${i.name} ${i.part_no} ${i.brand}`.toLowerCase().includes(w))).slice(0, 7)
    return [...saved.map(fromItem), ...(await findNbc(query))]
  }
  const remember = async (l: DraftLine) => {
    try {
      const read = readLine(l, lines.indexOf(l))
      await api('POST', '/items', { name: read.description, part_no: read.part_no, hsn: read.hsn, unit: read.unit, rate: read.rate, gst: read.gst })
      reloadItems()
      notify('Saved to the price list')
    } catch (e) {
      notify(asError(e).message, true)
    }
  }

  const save = (e: FormEvent) => {
    e.preventDefault()
    run(async () => {
      const filled = lines.filter((l, i) => !isBlank(l) || (i === 0 && lines.every(isBlank)))
      // rows left empty are dropped, so item numbers in messages match what is on the screen
      if (filled.length !== lines.length) setLines(filled)
      const body = { ...v, kind, customer_id: customer?.id, lead_id: doc ? doc.lead_id : (lead?.id ?? null), lines: filled.map(readLine) }
      const saved = await api<{ id: number }>(doc ? 'PUT' : 'POST', doc ? `/documents/${doc.id}` : '/documents', body)
      changed.current = false
      navigate(`/${kind}s/${saved.id}`, { replace: true })
    })
  }
  const back = doc ? { to: `/${kind}s/${doc.id}`, label: doc.number ?? 'Draft' } : { to: `/${kind}s`, label: invoice ? 'Invoices' : 'Quotations' }

  return (
    <Page back={back} title={doc ? `Edit ${doc.number ?? 'invoice draft'}` : invoice ? 'New invoice' : 'New quotation'}>
      <form onSubmit={save} className="space-y-5">
        <Panel className="grid gap-x-5 gap-y-4 p-4 md:grid-cols-12">
          <div className="md:col-span-6">
            <Field label="Customer" error={at('customer_id')}>
              <Suggest
                label="Customer"
                placeholder="Type a company name"
                value={customerText}
                onChange={(text) => {
                  setCustomerText(text)
                  setCustomer(undefined)
                }}
                find={async (q) => (await api<{ rows: Customer[] }>('GET', `/customers?q=${encodeURIComponent(q)}`)).rows.slice(0, 8).map((c) => ({ id: String(c.id), title: c.company, note: [c.contact, c.city].filter(Boolean).join(', '), customer: c }))}
                onPick={(o) => choose(o.customer)}
                footer={
                  <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => setDialog('add')} className="flex w-full items-center gap-1.5 border-t border-steel-200 px-3 py-2 text-left text-[13.5px] font-semibold text-blue-700 hover:bg-blue-50">
                    <Plus aria-hidden="true" className="size-4" /> Add {customer || !customerText.trim() ? 'a new customer' : `"${customerText.trim()}"`}
                  </button>
                }
              />
            </Field>
            {customer && (
              <p className="mt-1.5 text-[13px] text-steel-600">
                {[customer.address.replace(/\n/g, ', '), customer.city, STATES[customer.state_code], customer.gstin && `GSTIN ${customer.gstin}`].filter(Boolean).join(', ') || 'No address yet.'}{' '}
                <button type="button" onClick={() => setDialog('edit')} className="font-semibold text-blue-700 hover:underline">
                  {customer.address && customer.state_code ? 'Edit' : 'Add address and GSTIN'}
                </button>
              </p>
            )}
          </div>
          <Field label="Date" className="md:col-span-3" error={at('issue_date')}>
            <Input type="date" required value={v.issue_date} onChange={(e) => set({ issue_date: e.target.value, ...(e.target.value && { due_date: addDays(e.target.value, days) }) })} />
          </Field>
          <Field label={invoice ? 'Payment due' : 'Valid until'} className="md:col-span-3" error={at('due_date')}>
            <Input type="date" required value={v.due_date} onChange={(e) => set({ due_date: e.target.value })} />
          </Field>
          <Field label="Place of supply" className="md:col-span-6" hint={v.place_of_supply && (interState ? 'Another state: IGST applies' : 'Same state: CGST and SGST apply')} error={at('place_of_supply')}>
            <Select value={v.place_of_supply} onChange={(e) => set({ place_of_supply: e.target.value })}>
              <StateOptions />
            </Select>
          </Field>
          <Field label={invoice ? 'Customer PO number' : 'Customer reference'} className="md:col-span-3" error={at('po_no')}>
            <Input value={v.po_no} onChange={(e) => set({ po_no: e.target.value })} />
          </Field>
          <Field label={invoice ? 'PO date' : 'Reference date'} className="md:col-span-3" error={at('po_date')}>
            <Input type="date" value={v.po_date} onChange={(e) => set({ po_date: e.target.value })} />
          </Field>
          {invoice && (
            <Field label="Dispatch: transporter, vehicle or e-way bill" className="md:col-span-12" error={at('transport')}>
              <Input value={v.transport} onChange={(e) => set({ transport: e.target.value })} />
            </Field>
          )}
        </Panel>

        <Panel title="Items" aside={<span className="text-[13px] text-steel-600">Type an NBC number, such as 6205, to fill a line</span>}>
          <div className="hidden grid-cols-[minmax(0,1fr)_5.5rem_5rem_5.2rem_7rem_4.5rem_4.5rem_7rem_4.6rem] gap-2 border-b border-steel-200 px-4 py-2 text-[12px] font-semibold text-steel-600 lg:grid">
            <span>Description and part number</span>
            <span>HSN/SAC</span>
            <span>Qty</span>
            <span>Unit</span>
            <span>Rate (₹)</span>
            <span>Disc. %</span>
            <span>GST %</span>
            <span className="text-right">Amount (₹)</span>
            <span />
          </div>
          <ul className="divide-y divide-steel-200">
            {lines.map((l, i) => {
              const bad = (f: string) => error?.field === `lines.${i}.${f}`
              const cell = (key: 'part_no' | 'hsn' | 'qty' | 'rate' | 'discount' | 'gst', label: string, figure = true) => (
                <label>
                  <span className="mb-1 block text-[12px] font-semibold text-steel-600 lg:sr-only">{label}</span>
                  <input
                    className={`field h-10 ${figure ? 'text-right' : ''} ${bad(key) ? 'border-danger-700!' : ''}`}
                    inputMode={key === 'part_no' ? undefined : key === 'hsn' ? 'numeric' : 'decimal'}
                    aria-invalid={bad(key)}
                    value={l[key]}
                    onChange={(e) => setLine(l.key, { [key]: e.target.value })}
                  />
                </label>
              )
              return (
                <li key={l.key} className="grid grid-cols-3 gap-2 px-4 py-3 sm:grid-cols-6 lg:grid-cols-[minmax(0,1fr)_5.5rem_5rem_5.2rem_7rem_4.5rem_4.5rem_7rem_4.6rem]">
                  <div className="col-span-full space-y-1.5 lg:col-span-1">
                    <Suggest label={`Item ${i + 1} description`} placeholder="Description or part number" value={l.description} invalid={bad('description')} onChange={(description) => setLine(l.key, { description })} find={suggestItems} onPick={(s) => setLine(l.key, s.fill)} />
                    <input aria-label={`Item ${i + 1} part number`} placeholder="Part number" className="field h-8 text-[13px]" value={l.part_no} onChange={(e) => setLine(l.key, { part_no: e.target.value })} />
                  </div>
                  {cell('hsn', 'HSN/SAC', false)}
                  {cell('qty', 'Qty')}
                  <label>
                    <span className="mb-1 block text-[12px] font-semibold text-steel-600 lg:sr-only">Unit</span>
                    <select className="field h-10 px-1.5" value={l.unit} onChange={(e) => setLine(l.key, { unit: e.target.value })}>
                      {[...new Set([...UNITS, l.unit])].map((u) => (
                        <option key={u}>{u}</option>
                      ))}
                    </select>
                  </label>
                  {cell('rate', 'Rate (₹)')}
                  {cell('discount', 'Disc. %')}
                  {cell('gst', 'GST %')}
                  <div className="max-lg:col-span-2 max-sm:col-span-2 max-lg:self-end">
                    <span className="block h-10 text-right leading-10 font-semibold tabular-nums max-lg:text-left">{rupees(totals.lines[i]?.taxable ?? 0)}</span>
                  </div>
                  <div className="flex h-10 items-center justify-end gap-0.5 max-lg:self-end max-lg:justify-self-end">
                    <button type="button" onClick={() => remember(l)} disabled={!l.description.trim()} title="Save to price list" aria-label={`Save item ${i + 1} to the price list`} className="grid size-9 place-items-center rounded text-steel-600 hover:bg-steel-100 disabled:opacity-40">
                      <BookmarkPlus aria-hidden="true" className="size-[18px]" />
                    </button>
                    <button type="button" onClick={() => { changed.current = true; setLines(lines.length > 1 ? lines.filter((x) => x.key !== l.key) : [blankLine()]) }} title="Remove item" aria-label={`Remove item ${i + 1}`} className="grid size-9 place-items-center rounded text-steel-600 hover:bg-danger-50 hover:text-danger-700">
                      <Trash2 aria-hidden="true" className="size-[18px]" />
                    </button>
                  </div>
                  {error?.field?.startsWith(`lines.${i}.`) && (
                    <p role="alert" className="col-span-full text-[13px] text-danger-700">
                      {error.message}
                    </p>
                  )}
                </li>
              )
            })}
          </ul>
          <div className="flex flex-wrap items-start justify-between gap-5 border-t border-steel-200 p-4">
            <Button onClick={() => setLines([...lines, blankLine()])}>
              <Plus aria-hidden="true" className="size-4" /> Add item
            </Button>
            <dl className="grid w-full max-w-xs grid-cols-[1fr_auto] gap-x-6 gap-y-1 tabular-nums">
              {(
                [
                  ['Discount', -totals.discount],
                  ['Taxable value', totals.taxable],
                  ['CGST', totals.cgst],
                  ['SGST', totals.sgst],
                  ['IGST', totals.igst],
                  ['Round off', totals.round_off],
                ] as const
              ).map(
                ([label, value]) =>
                  (value !== 0 || label === 'Taxable value') && (
                    <div key={label} className="contents">
                      <dt className="text-steel-600">{label}</dt>
                      <dd className="text-right">{rupees(value)}</dd>
                    </div>
                  ),
              )}
              <div className="col-span-2 mt-1 flex justify-between border-t border-steel-300 pt-2 text-[16px] font-bold text-navy-900">
                <dt>Total</dt>
                <dd>₹{rupees(totals.total)}</dd>
              </div>
            </dl>
          </div>
        </Panel>

        <Panel className="grid gap-5 p-4 md:grid-cols-2">
          <Field label="Terms and conditions">
            <Area rows={5} value={v.terms} onChange={(e) => set({ terms: e.target.value })} />
          </Field>
          <Field label="Notes for the customer" hint="Printed above the terms">
            <Area rows={5} value={v.notes} onChange={(e) => set({ notes: e.target.value })} />
          </Field>
        </Panel>

        <FormError error={error} fields={FIELDS} />
        <div className="flex gap-2">
          <Button type="submit" look="primary" busy={busy}>
            {doc ? 'Save changes' : invoice ? 'Save draft' : 'Save quotation'}
          </Button>
          <Button onClick={() => navigate(-1)}>Cancel</Button>
        </div>
      </form>
      {dialog && (
        <CustomerDialog
          customer={dialog === 'edit' ? customer : undefined}
          name={customer ? '' : customerText.trim()}
          onClose={() => setDialog(null)}
          onSaved={(c) => {
            choose(c)
            setDialog(null)
          }}
        />
      )}
    </Page>
  )
}
