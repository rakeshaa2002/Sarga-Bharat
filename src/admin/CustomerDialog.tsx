import { useState, type ChangeEvent, type FormEvent } from 'react'
import { GSTIN_PATTERN, STATES, gstinCheckOk, type Customer } from '../../shared/crm'
import { api, notify, useAction } from './api'
import { Area, Button, Dialog, Field, FormError, Input, Select } from './ui'

const FIELDS = ['company', 'contact', 'email', 'phone', 'gstin', 'address', 'city', 'pincode', 'state_code', 'ship_to', 'notes']

export function StateOptions() {
  return (
    <>
      <option value="">Choose a state</option>
      {Object.entries(STATES)
        .sort((a, b) => a[1].localeCompare(b[1]))
        .map(([code, name]) => (
          <option key={code} value={code}>
            {name} ({code})
          </option>
        ))}
    </>
  )
}

/** Adds a customer, or changes the one given. */
export function CustomerDialog({ customer, name = '', onClose, onSaved }: { customer?: Customer; name?: string; onClose: () => void; onSaved: (c: Customer) => void }) {
  const [v, setV] = useState({
    company: customer?.company ?? name, contact: customer?.contact ?? '', email: customer?.email ?? '', phone: customer?.phone ?? '', gstin: customer?.gstin ?? '',
    address: customer?.address ?? '', city: customer?.city ?? '', pincode: customer?.pincode ?? '', state_code: customer?.state_code ?? '', ship_to: customer?.ship_to ?? '', notes: customer?.notes ?? '',
  })
  const { busy, error, run } = useAction()
  const on = (key: keyof typeof v) => ({ value: v[key], onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setV({ ...v, [key]: e.target.value }) })
  const at = (f: string) => (error?.field === f ? error.message : undefined)

  const setGstin = (raw: string) => {
    const gstin = raw.toUpperCase().replace(/\s/g, '')
    // the first two digits are the state
    setV({ ...v, gstin, state_code: gstin.length >= 2 && STATES[gstin.slice(0, 2)] ? gstin.slice(0, 2) : v.state_code })
  }
  const doubtful = GSTIN_PATTERN.test(v.gstin) && !gstinCheckOk(v.gstin)
  const save = (e: FormEvent) => {
    e.preventDefault()
    run(async () => {
      const saved = await api<Customer>(customer ? 'PUT' : 'POST', customer ? `/customers/${customer.id}` : '/customers', v)
      notify(customer ? 'Customer saved' : 'Customer added')
      onSaved(saved)
    })
  }
  return (
    <Dialog title={customer ? 'Edit customer' : 'Add customer'} wide onClose={onClose}>
      <form onSubmit={save} className="grid gap-4 sm:grid-cols-6">
        <Field label="Company" className="sm:col-span-3" error={at('company')}>
          <Input required autoFocus {...on('company')} />
        </Field>
        <Field
          label="GSTIN"
          className="sm:col-span-3"
          hint={doubtful ? <span className="text-orange-700">The last character doesn't fit the rest. Please check it for a typing mistake.</span> : 'Leave empty if not registered'}
          error={at('gstin')}
        >
          <Input maxLength={18} className="uppercase" value={v.gstin} onChange={(e) => setGstin(e.target.value)} />
        </Field>
        <Field label="Contact person" className="sm:col-span-2" error={at('contact')}>
          <Input {...on('contact')} />
        </Field>
        <Field label="Phone" className="sm:col-span-2" error={at('phone')}>
          <Input type="tel" {...on('phone')} />
        </Field>
        <Field label="Email" className="sm:col-span-2" error={at('email')}>
          <Input type="email" {...on('email')} />
        </Field>
        <Field label="Billing address" className="sm:col-span-6" error={at('address')}>
          <Area rows={2} {...on('address')} />
        </Field>
        <Field label="City" className="sm:col-span-2" error={at('city')}>
          <Input {...on('city')} />
        </Field>
        <Field label="PIN code" className="sm:col-span-2" error={at('pincode')}>
          <Input inputMode="numeric" {...on('pincode')} />
        </Field>
        <Field label="State" className="sm:col-span-2" error={at('state_code')}>
          <Select {...on('state_code')}>
            <StateOptions />
          </Select>
        </Field>
        <Field label="Delivery address, if different" className="sm:col-span-3" error={at('ship_to')}>
          <Area rows={2} {...on('ship_to')} />
        </Field>
        <Field label="Notes for the office" className="sm:col-span-3" error={at('notes')}>
          <Area rows={2} {...on('notes')} />
        </Field>
        <div className="space-y-4 sm:col-span-6">
          <FormError error={error} fields={FIELDS} />
          <Button type="submit" look="primary" busy={busy}>
            {customer ? 'Save customer' : 'Add customer'}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
