import { useState, type ChangeEvent, type FormEvent } from 'react'
import { SOURCES, addDays, today, type Lead } from '../../shared/crm'
import { ApiError, api, fromPaise, notify, toPaise, useAction, useSession } from './api'
import { Area, Button, Dialog, Field, FormError, Input, Select } from './ui'

const FIELDS = ['name', 'company', 'phone', 'email', 'interest', 'quantity', 'message', 'source', 'follow_up', 'value', 'owner_id']

/** Adds a lead, or changes the one given. */
export function LeadDialog({ lead, onClose, onSaved }: { lead?: Lead; onClose: () => void; onSaved: (lead: Lead) => void }) {
  const { user, people } = useSession()
  const [v, setV] = useState({
    name: lead?.name ?? '', company: lead?.company ?? '', phone: lead?.phone ?? '', email: lead?.email ?? '', interest: lead?.interest ?? '',
    quantity: lead?.quantity ?? '', message: lead?.message ?? '', source: lead?.source ?? 'Phone call', follow_up: lead ? (lead.follow_up ?? '') : addDays(today(), 1),
    value: fromPaise(lead?.value ?? 0), owner_id: String(lead ? (lead.owner_id ?? '') : user.id),
  })
  const { busy, error, run } = useAction()
  const on = (key: keyof typeof v) => ({ value: v[key], onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setV({ ...v, [key]: e.target.value }) })
  const at = (f: string) => (error?.field === f ? error.message : undefined)

  const save = (e: FormEvent) => {
    e.preventDefault()
    run(async () => {
      const value = toPaise(v.value)
      if (Number.isNaN(value)) throw new ApiError(400, 'Enter an amount in rupees, such as 25000.', 'value')
      const body = { ...v, value, owner_id: v.owner_id ? Number(v.owner_id) : null }
      const saved = await api<Lead>(lead ? 'PUT' : 'POST', lead ? `/leads/${lead.id}` : '/leads', body)
      notify(lead ? 'Lead saved' : 'Lead added')
      onSaved(saved)
    })
  }
  return (
    <Dialog title={lead ? 'Edit lead' : 'Add lead'} wide onClose={onClose}>
      <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
        <Field label="Contact name" error={at('name')}>
          <Input required autoFocus {...on('name')} />
        </Field>
        <Field label="Company" error={at('company')}>
          <Input {...on('company')} />
        </Field>
        <Field label="Phone" error={at('phone')}>
          <Input type="tel" {...on('phone')} />
        </Field>
        <Field label="Email" error={at('email')}>
          <Input type="email" {...on('email')} />
        </Field>
        <Field label="Interested in" error={at('interest')}>
          <Input placeholder="6205 bearings, timing belts, CNC job" {...on('interest')} />
        </Field>
        <Field label="Quantity" error={at('quantity')}>
          <Input {...on('quantity')} />
        </Field>
        <Field label="Requirement" className="sm:col-span-2" error={at('message')}>
          <Area rows={3} {...on('message')} />
        </Field>
        <Field label="Came from">
          <Select {...on('source')}>
            {SOURCES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </Select>
        </Field>
        <Field label="Expected value (₹)" error={at('value')}>
          <Input inputMode="decimal" {...on('value')} />
        </Field>
        <Field label="Follow up on" error={at('follow_up')}>
          <Input type="date" {...on('follow_up')} />
        </Field>
        <Field label="Assigned to">
          <Select {...on('owner_id')}>
            <option value="">Nobody yet</option>
            {people.filter((p) => p.active || p.id === lead?.owner_id).map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
        </Field>
        <div className="space-y-4 sm:col-span-2">
          <FormError error={error} fields={FIELDS} />
          <Button type="submit" look="primary" busy={busy}>
            {lead ? 'Save lead' : 'Add lead'}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}

/** Asks why before a lead is marked lost: the reasons are what makes the list worth reading later. */
export function LostDialog({ onClose, onConfirm }: { onClose: () => void; onConfirm: (reason: string) => Promise<void> }) {
  const [reason, setReason] = useState('')
  const { busy, error, run } = useAction()
  const reasons = ['Price too high', 'Bought elsewhere', 'Could not supply in time', 'No reply', 'Not needed any more']
  return (
    <Dialog title="Why was this lead lost?" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          run(() => onConfirm(reason))
        }}
        className="space-y-4"
      >
        <Field label="Reason">
          <Input required autoFocus list="lost-reasons" value={reason} onChange={(e) => setReason(e.target.value)} />
        </Field>
        <datalist id="lost-reasons">
          {reasons.map((r) => (
            <option key={r} value={r} />
          ))}
        </datalist>
        <FormError error={error} />
        <Button type="submit" look="primary" busy={busy}>
          Mark as lost
        </Button>
      </form>
    </Dialog>
  )
}
