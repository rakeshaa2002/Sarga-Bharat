import { Download } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { DOC_NAME, docState, formatDate, rupeesShort, today, type CrmDocument, type DocKind } from '../../../shared/crm'
import { useLoad, useSettled } from '../api'
import { Button, ButtonAnchor, ButtonLink, Dialog, DocState, Empty, Field, Input, Page, Pending, SearchBox } from '../ui'

type Row = Pick<CrmDocument, 'id' | 'kind' | 'number' | 'status' | 'issue_date' | 'due_date' | 'total' | 'paid'> & { company: string }

const filters: Record<DocKind, { id: string; label: string; match: string[] }[]> = {
  quote: [
    { id: 'draft', label: 'Draft', match: ['draft'] },
    { id: 'sent', label: 'Waiting', match: ['sent'] },
    { id: 'expired', label: 'Expired', match: ['expired'] },
    { id: 'accepted', label: 'Accepted', match: ['accepted'] },
    { id: 'rejected', label: 'Declined', match: ['rejected'] },
  ],
  invoice: [
    { id: 'draft', label: 'Draft', match: ['draft'] },
    { id: 'unpaid', label: 'Unpaid', match: ['unpaid', 'part', 'overdue'] },
    { id: 'overdue', label: 'Overdue', match: ['overdue'] },
    { id: 'paid', label: 'Paid', match: ['paid'] },
    { id: 'cancelled', label: 'Cancelled', match: ['cancelled'] },
  ],
}

export function Documents({ kind }: { kind: DocKind }) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [exporting, setExporting] = useState(false)
  const q = useSettled(search)
  const { data, error, reload } = useLoad<{ rows: Row[]; more: boolean }>(`/documents?kind=${kind}&q=${encodeURIComponent(q)}`)
  const invoice = kind === 'invoice'
  const match = filters[kind].find((f) => f.id === filter)?.match
  const rows = data?.rows.filter((d) => !match || match.includes(docState(d).id)) ?? []
  const sum = rows.reduce((a, d) => a + (d.status === 'cancelled' ? 0 : invoice ? d.total - d.paid : d.total), 0)

  return (
    <Page
      title={invoice ? 'Invoices' : 'Quotations'}
      actions={
        <>
          {invoice && (
            <Button onClick={() => setExporting(true)}>
              <Download aria-hidden="true" className="size-4" /> Sales register
            </Button>
          )}
          <ButtonLink to={`/${kind}s/new`} look="primary">
            {invoice ? 'New invoice' : 'New quotation'}
          </ButtonLink>
        </>
      }
    >
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <SearchBox value={search} onChange={setSearch} label="Search number, customer, PO" />
        <div className="-mx-4 flex gap-1 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="group" aria-label="Status">
          {[{ id: 'all', label: 'All' }, ...filters[kind]].map((f) => (
            <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)} className="h-8 shrink-0 rounded px-3 text-[13px] font-semibold text-steel-600 hover:bg-steel-200 aria-pressed:bg-steel-200 aria-pressed:text-navy-900">
              {f.label}
            </button>
          ))}
        </div>
      </div>
      {!data ? (
        <Pending error={error} retry={reload} />
      ) : (
        <div className="panel">
          {rows.length ? (
            <table className="w-full">
              <thead className="border-b border-steel-200 max-md:hidden">
                <tr>
                  <th className="th">Number</th>
                  <th className="th">Customer</th>
                  <th className="th max-lg:hidden">Date</th>
                  <th className="th">{invoice ? 'Due' : 'Valid until'}</th>
                  <th className="th">Status</th>
                  <th className="th text-right">Total</th>
                  {invoice && <th className="th text-right">Pending</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-steel-200">
                {rows.map((d) => (
                  <tr key={d.id} className="relative hover:bg-steel-50 max-md:grid max-md:grid-cols-[minmax(0,1fr)_auto] max-md:gap-x-3 max-md:px-4 max-md:py-3">
                    <td className="td whitespace-nowrap max-md:order-3 max-md:p-0 max-md:text-[13px]">
                      <Link to={`/${kind}s/${d.id}`} className="font-semibold text-navy-900 after:absolute after:inset-0">
                        {d.number ?? 'Not issued'}
                      </Link>
                    </td>
                    <td className="td max-w-72 truncate max-md:order-1 max-md:p-0 max-md:font-semibold">{d.company}</td>
                    <td className="td whitespace-nowrap max-lg:hidden">{formatDate(d.issue_date)}</td>
                    <td className="td whitespace-nowrap max-md:hidden">{formatDate(d.due_date)}</td>
                    <td className="td max-md:order-4 max-md:p-0 max-md:text-right">
                      <DocState doc={d} />
                    </td>
                    <td className="td text-right font-semibold tabular-nums max-md:order-2 max-md:p-0">{rupeesShort(d.total)}</td>
                    {invoice && <td className="td text-right tabular-nums max-md:hidden">{d.status === 'issued' && d.total > d.paid ? rupeesShort(d.total - d.paid) : '–'}</td>}
                  </tr>
                ))}
              </tbody>
              {sum > 0 && (
                <tfoot className="border-t border-steel-200 bg-steel-50 text-[13px] text-steel-600">
                  <tr>
                    <td colSpan={invoice ? 7 : 6} className="px-3 py-2.5 text-right max-md:px-4">
                      {rows.length} shown, <span className="font-semibold text-navy-900">{rupeesShort(sum)}</span> {invoice ? 'pending' : 'in total'}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          ) : q || match ? (
            <Empty title={`No ${invoice ? 'invoices' : 'quotations'} match`} />
          ) : (
            <Empty title={`No ${invoice ? 'invoices' : 'quotations'} yet`}>
              {invoice ? 'Open an accepted quotation and choose Make invoice, or start one from here.' : 'Make one from a lead to carry its details over, or start one from here.'}
            </Empty>
          )}
        </div>
      )}
      {data?.more && <p className="mt-3 text-[13px] text-steel-600">Showing the latest 300. Search to find older ones.</p>}
      {exporting && <ExportDialog onClose={() => setExporting(false)} />}
    </Page>
  )
}

function ExportDialog({ onClose }: { onClose: () => void }) {
  const month = `${today().slice(0, 7)}-01`
  const [from, setFrom] = useState(month)
  const [to, setTo] = useState(today())
  return (
    <Dialog title="Sales register" onClose={onClose}>
      <p className="mb-4 text-steel-600">
        A spreadsheet of every {DOC_NAME.invoice.toLowerCase()} in this period, split by HSN code and GST rate, for your accountant.
      </p>
      <div className="mb-5 grid grid-cols-2 gap-3">
        <Field label="From">
          <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </Field>
        <Field label="To">
          <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </Field>
      </div>
      <ButtonAnchor look="primary" href={`/api/invoices.csv?from=${from}&to=${to}`} download onClick={onClose}>
        <Download aria-hidden="true" className="size-4" /> Download
      </ButtonAnchor>
    </Dialog>
  )
}
