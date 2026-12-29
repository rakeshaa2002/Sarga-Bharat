import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { STATES, rupeesShort, type Customer } from '../../../shared/crm'
import { useLoad, useSettled } from '../api'
import { CustomerDialog } from '../CustomerDialog'
import { Button, Empty, Page, Pending, SearchBox } from '../ui'

export function Customers() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [adding, setAdding] = useState(false)
  const q = useSettled(search)
  const { data, error, reload } = useLoad<{ rows: (Customer & { invoiced: number; pending: number })[]; more: boolean }>(`/customers?q=${encodeURIComponent(q)}`)
  return (
    <Page
      title="Customers"
      actions={
        <Button look="primary" onClick={() => setAdding(true)}>
          Add customer
        </Button>
      }
    >
      <div className="mb-3">
        <SearchBox value={search} onChange={setSearch} label="Search company, contact, GSTIN, city" />
      </div>
      {!data ? (
        <Pending error={error} retry={reload} />
      ) : (
        <div className="panel">
          {data.rows.length ? (
            <table className="w-full">
              <thead className="border-b border-steel-200 max-md:hidden">
                <tr>
                  <th className="th">Company</th>
                  <th className="th">GSTIN</th>
                  <th className="th">Place</th>
                  <th className="th text-right">Invoiced</th>
                  <th className="th text-right">Pending</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-steel-200">
                {data.rows.map((c) => (
                  <tr key={c.id} className="relative hover:bg-steel-50 max-md:grid max-md:grid-cols-[minmax(0,1fr)_auto] max-md:gap-x-3 max-md:px-4 max-md:py-3">
                    <td className="td max-w-72 max-md:p-0">
                      <Link to={`/customers/${c.id}`} className="block truncate font-semibold text-navy-900 after:absolute after:inset-0">
                        {c.company}
                      </Link>
                      <span className="block truncate text-[13px] text-steel-600">{[c.contact, c.phone || c.email].filter(Boolean).join(' · ')}</span>
                    </td>
                    <td className="td max-md:hidden">{c.gstin || '–'}</td>
                    <td className="td max-md:hidden">{[c.city, STATES[c.state_code]].filter(Boolean).join(', ') || '–'}</td>
                    <td className="td text-right tabular-nums max-md:hidden">{c.invoiced ? rupeesShort(c.invoiced) : '–'}</td>
                    <td className="td text-right tabular-nums max-md:p-0">{c.pending ? <span className="font-semibold text-orange-700">{rupeesShort(c.pending)}</span> : <span className="max-md:hidden">–</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : q ? (
            <Empty title="No customers match" />
          ) : (
            <Empty title="No customers yet">A lead becomes a customer when you make its first quotation. You can also add one here.</Empty>
          )}
        </div>
      )}
      {adding && <CustomerDialog onClose={() => setAdding(false)} onSaved={(c) => navigate(`/customers/${c.id}`)} />}
    </Page>
  )
}
