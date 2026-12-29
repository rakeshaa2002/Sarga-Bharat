import { useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import { financialYear, today, type Settings as Company, type User } from '../../../shared/crm'
import { ApiError, api, notify, useAction, useLoad, useSession } from '../api'
import { Area, Button, Dialog, Field, FormError, Input, Page, Panel, Pending, Select } from '../ui'

export function Settings() {
  const { user } = useSession()
  const { data, error, reload } = useLoad<{ settings: Company; mail_ready: boolean }>('/settings')
  if (!data) return <Pending error={error} retry={reload} />
  return (
    <Page title="Settings">
      <div className="space-y-5">
        {user.role === 'owner' ? (
          <>
            <Mail ready={data.mail_ready} />
            <People />
            <CompanyForm start={data.settings} />
          </>
        ) : (
          <p className="text-steel-600">Company details, email and people are kept by the owner.</p>
        )}
      </div>
    </Page>
  )
}

function Mail({ ready }: { ready: boolean }) {
  const { user } = useSession()
  const { busy, error, run } = useAction()
  const test = () =>
    run(async () => {
      const { to } = await api<{ to: string }>('POST', '/settings/test-mail')
      notify(`Test email sent to ${to}`)
    })
  return (
    <Panel title="Email">
      <div className="flex flex-wrap items-center justify-between gap-4 p-4">
        <p className="max-w-2xl text-steel-600">
          {ready
            ? `Connected. Send a test to ${user.email} to make sure messages arrive.`
            : 'Not connected yet. In the hosting settings (Vercel, Environment Variables), add SMTP_USER with the Gmail address and SMTP_PASS with a Gmail app password, then redeploy.'}
        </p>
        <Button busy={busy} disabled={!ready} onClick={test}>
          Send test email
        </Button>
        <div className="w-full empty:hidden">
          <FormError error={error} />
        </div>
      </div>
    </Panel>
  )
}

function People() {
  const { user, people, reload } = useSession()
  const [open, setOpen] = useState<User | 'new' | null>(null)
  return (
    <Panel
      title="People"
      aside={
        <Button small onClick={() => setOpen('new')}>
          Add person
        </Button>
      }
    >
      <ul className="divide-y divide-steel-200">
        {people.map((p) => (
          <li key={p.id} className="flex items-center gap-4 px-4 py-2.5">
            <span className={`min-w-0 flex-1 ${p.active ? '' : 'opacity-60'}`}>
              <span className="block truncate font-semibold text-navy-900">
                {p.name}
                {p.id === user.id && <span className="font-normal text-steel-600"> (you)</span>}
              </span>
              <span className="block truncate text-[13px] text-steel-600">{p.email}</span>
            </span>
            <span className="text-[13px] text-steel-600">{p.active ? (p.role === 'owner' ? 'Owner' : 'Staff') : 'No access'}</span>
            <Button small onClick={() => setOpen(p)}>
              Edit
            </Button>
          </li>
        ))}
      </ul>
      {open && (
        <PersonDialog
          person={open === 'new' ? undefined : open}
          onClose={() => setOpen(null)}
          onDone={() => {
            setOpen(null)
            reload()
          }}
        />
      )}
    </Panel>
  )
}

function PersonDialog({ person, onClose, onDone }: { person?: User; onClose: () => void; onDone: () => void }) {
  const { user } = useSession()
  const [v, setV] = useState({ name: person?.name ?? '', email: person?.email ?? '', role: person?.role ?? 'staff', password: '', active: person?.active ?? true })
  const { busy, error, run } = useAction()
  const at = (f: string) => (error?.field === f ? error.message : undefined)
  const self = person?.id === user.id
  const save = (e: FormEvent) => {
    e.preventDefault()
    run(async () => {
      await api(person ? 'PATCH' : 'POST', person ? `/users/${person.id}` : '/users', v)
      notify(person ? 'Saved' : `${v.name} can now sign in`)
      onDone()
    })
  }
  return (
    <Dialog title={person ? person.name : 'Add person'} onClose={onClose}>
      <form onSubmit={save} className="space-y-4">
        <Field label="Name" error={at('name')}>
          <Input required autoFocus value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} />
        </Field>
        {!person && (
          <Field label="Email, used to sign in" error={at('email')}>
            <Input type="email" required value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} />
          </Field>
        )}
        {!self && (
          <>
            <Field label="Access" hint="Owners can also change settings, add people, delete records and cancel invoices">
              <Select value={v.role} onChange={(e) => setV({ ...v, role: e.target.value as User['role'] })}>
                <option value="staff">Staff</option>
                <option value="owner">Owner</option>
              </Select>
            </Field>
            <Field label={person ? 'New password' : 'First password'} hint={person ? 'Leave empty to keep the present one' : 'At least 10 characters. They can change it after signing in.'} error={at('password')}>
              <Input type="password" autoComplete="new-password" required={!person} value={v.password} onChange={(e) => setV({ ...v, password: e.target.value })} />
            </Field>
            {person && <Check label="Can sign in" checked={v.active} onChange={(active) => setV({ ...v, active })} />}
          </>
        )}
        <FormError error={error} fields={['name', 'email', 'password']} />
        <Button type="submit" look="primary" busy={busy}>
          Save
        </Button>
      </form>
    </Dialog>
  )
}

function Check({ label, checked, onChange }: { label: ReactNode; checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-4 accent-blue-700" />
      {label}
    </label>
  )
}

type TextKey = { [K in keyof Company]: Company[K] extends string ? K : never }[keyof Company]

function CompanyForm({ start }: { start: Company }) {
  const [v, setV] = useState(start)
  const [days, setDays] = useState({ quote_valid_days: String(start.quote_valid_days), invoice_due_days: String(start.invoice_due_days) })
  const { busy, error, run } = useAction()
  const at = (f: string) => (error?.field === f ? error.message : undefined)
  const input = (key: TextKey, label: string, className = '', hint?: string) => (
    <Field label={label} className={className} hint={hint} error={at(key)}>
      <Input value={v[key]} onChange={(e: ChangeEvent<HTMLInputElement>) => setV({ ...v, [key]: e.target.value })} />
    </Field>
  )
  const area = (key: TextKey, label: string, className: string, rows: number) => (
    <Field label={label} className={className} error={at(key)}>
      <Area rows={rows} value={v[key]} onChange={(e) => setV({ ...v, [key]: e.target.value })} />
    </Field>
  )
  const dayInput = (key: keyof typeof days, label: string) => (
    <Field label={label} className="sm:col-span-3" error={at(key)}>
      <Input inputMode="numeric" value={days[key]} onChange={(e) => setDays({ ...days, [key]: e.target.value })} />
    </Field>
  )
  const save = (e: FormEvent) => {
    e.preventDefault()
    run(async () => {
      const read = (key: keyof typeof days) => {
        if (!/^\d{1,3}$/.test(days[key].trim())) throw new ApiError(400, 'Enter a number of days.', key)
        return Number(days[key])
      }
      const { settings } = await api<{ settings: Company }>('PUT', '/settings', { ...v, quote_valid_days: read('quote_valid_days'), invoice_due_days: read('invoice_due_days') })
      setV(settings)
      notify('Settings saved')
    })
  }
  const fy = financialYear(today())
  return (
    <form onSubmit={save} className="space-y-5">
      <Panel title="Company, as printed on quotations and invoices">
        <div className="grid gap-4 p-4 sm:grid-cols-6">
          {input('name', 'Company name', 'sm:col-span-3')}
          {input('legal_name', 'Proprietor', 'sm:col-span-3', 'Printed as "Prop." beside the GSTIN. Leave empty to leave it out.')}
          {input('gstin', 'GSTIN', 'sm:col-span-2')}
          {input('phone', 'Phone', 'sm:col-span-2')}
          {input('email', 'Email, where replies come', 'sm:col-span-2')}
          {area('address', 'Address', 'sm:col-span-4', 2)}
          {input('website', 'Website', 'sm:col-span-2')}
        </div>
      </Panel>
      <Panel title="Bank details">
        <div className="grid gap-4 p-4 sm:grid-cols-6">
          {input('bank_account_name', 'Account name', 'sm:col-span-2')}
          {input('bank_account', 'Account number', 'sm:col-span-2')}
          {input('bank_ifsc', 'IFSC', 'sm:col-span-2')}
          {input('bank_name', 'Bank', 'sm:col-span-2')}
          {input('bank_branch', 'Branch', 'sm:col-span-2')}
          {input('upi', 'UPI ID', 'sm:col-span-2')}
        </div>
      </Panel>
      <Panel title="Numbers and terms">
        <div className="grid gap-4 p-4 sm:grid-cols-12">
          {input('quote_prefix', 'Quotation prefix', 'sm:col-span-3', `Such as ${v.quote_prefix}/${fy}/0001`)}
          {input('invoice_prefix', 'Invoice prefix', 'sm:col-span-3', `Such as ${v.invoice_prefix}/${fy}/0001`)}
          {dayInput('quote_valid_days', 'Quotations are valid for (days)')}
          {dayInput('invoice_due_days', 'Payment is due after (days)')}
          {area('quote_terms', 'Quotation terms', 'sm:col-span-6', 5)}
          {area('invoice_terms', 'Invoice terms', 'sm:col-span-6', 5)}
        </div>
      </Panel>
      <Panel title="Alerts">
        <div className="space-y-4 p-4">
          <Field label="Send alerts to" className="max-w-sm" error={at('notify_email')}>
            <Input type="email" value={v.notify_email} onChange={(e) => setV({ ...v, notify_email: e.target.value })} />
          </Field>
          <Check label="When an enquiry comes in from the website" checked={v.notify_leads} onChange={(notify_leads) => setV({ ...v, notify_leads })} />
          <Check label="Every morning, if there are follow-ups, overdue invoices or quotations about to expire" checked={v.daily_summary} onChange={(daily_summary) => setV({ ...v, daily_summary })} />
        </div>
      </Panel>
      <FormError error={error} fields={Object.keys(v)} />
      <Button type="submit" look="primary" busy={busy}>
        Save settings
      </Button>
    </form>
  )
}
