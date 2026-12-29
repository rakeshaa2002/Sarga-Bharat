import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { STATES, docState, rupeesShort, type Customer as CustomerRecord, type Lead } from '../../../shared/crm'
import { api, day, notify, useAction, useLoad, useSession } from '../api'
import { CustomerDialog } from '../CustomerDialog'
import { DocumentRows, type DocumentRow } from '../DocumentRows'
import { Button, ButtonLink, Empty, FormError, Page, Panel, Pending, StageState } from '../ui'

export function Customer() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useSession()
  const { data, error, reload } = useLoad<{ customer: CustomerRecord; documents: DocumentRow[]; leads: Lead[] }>(`/customers/${id}`)
  const [editing, setEditing] = useState(false)
  const removal = useAction()
  if (!data) return <Pending error={error} retry={reload} />
  const { customer: c, documents, leads } = data
  const pending = documents.filter((d) => d.kind === 'invoice' && d.status === 'issued').reduce((a, d) => a + d.total - d.paid, 0)
  const overdue = documents.some((d) => docState(d).id === 'overdue')
  const place = [[c.city, c.pincode].filter(Boolean).join(' '), STATES[c.state_code]].filter(Boolean).join(', ')

  const remove = () => {
    if (!window.confirm(`Delete ${c.company}? This can't be undone.`)) return
    removal.run(async () => {
      await api('DELETE', `/customers/${c.id}`)
      notify('Customer deleted')
      navigate('/customers')
    })
  }
  return (
    <Page
      back={{ to: '/customers', label: 'Customers' }}
      title={c.company}
      actions={
        <>
          <Button onClick={() => setEditing(true)}>Edit</Button>
          <ButtonLink to={`/invoices/new?customer=${c.id}`}>New invoice</ButtonLink>
          <ButtonLink to={`/quotes/new?customer=${c.id}`} look="primary">
            New quotation
          </ButtonLink>
        </>
      }
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-5 max-lg:order-2">
          <Panel title="Quotations and invoices" aside={pending > 0 && <span className={`text-[13px] font-semibold ${overdue ? 'text-danger-700' : 'text-orange-700'}`}>{rupeesShort(pending)} pending</span>}>
            {documents.length ? <DocumentRows rows={documents} /> : <Empty title="Nothing sent yet" />}
          </Panel>
          {leads.length > 0 && (
            <Panel title="Enquiries">
              <ul className="divide-y divide-steel-200">
                {leads.map((l) => (
                  <li key={l.id}>
                    <Link to={`/leads/${l.id}`} className="flex items-center justify-between gap-4 px-4 py-2.5 hover:bg-steel-50">
                      <span className="min-w-0 truncate">
                        <span className="font-semibold text-navy-900">{l.interest || l.name}</span> <span className="text-[13px] text-steel-600">{day(l.created_at)}</span>
                      </span>
                      <StageState stage={l.stage} />
                    </Link>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
        <div className="space-y-5 max-lg:order-1">
          <Panel>
            <dl className="space-y-3 px-4 py-4">
              {(
                [
                  ['Contact', [c.contact, c.phone, c.email].filter(Boolean).join('\n')],
                  ['Billing address', [c.address, place].filter(Boolean).join('\n')],
                  ['Delivery address', c.ship_to],
                  ['GSTIN', c.gstin || 'Not registered'],
                  ['Notes', c.notes],
                ] as const
              ).map(
                ([label, value]) =>
                  value && (
                    <div key={label}>
                      <dt className="text-[13px] text-steel-600">{label}</dt>
                      <dd className="break-words whitespace-pre-line">{value}</dd>
                    </div>
                  ),
              )}
            </dl>
          </Panel>
          <FormError error={removal.error} />
          {user.role === 'owner' && !documents.length && (
            <Button look="danger" small busy={removal.busy} onClick={remove}>
              Delete customer
            </Button>
          )}
        </div>
      </div>
      {editing && (
        <CustomerDialog
          customer={c}
          onClose={() => setEditing(false)}
          onSaved={() => {
            setEditing(false)
            reload()
          }}
        />
      )}
    </Page>
  )
}
