import { useState, type FormEvent } from 'react'
import { PAYMENT_METHODS, defaultMail, rupees, today, type CrmDocument, type Settings } from '../../shared/crm'
import { ApiError, api, notify, toPaise, useAction } from './api'
import { Area, Button, Dialog, Field, FormError, Input, Select } from './ui'

interface Props {
  doc: CrmDocument
  onClose: () => void
  onDone: () => void
}

export function SendDialog({ doc, settings, reminder, onClose, onDone }: Props & { settings: Settings; reminder: boolean }) {
  const draft = defaultMail(doc, settings, reminder)
  const [to, setTo] = useState(doc.party.email)
  const [cc, setCc] = useState('')
  const [subject, setSubject] = useState(draft.subject)
  const [body, setBody] = useState(draft.body)
  const { busy, error, run } = useAction()
  const at = (f: string) => (error?.field === f ? error.message : undefined)
  const send = (e: FormEvent) => {
    e.preventDefault()
    run(async () => {
      await api('POST', `/documents/${doc.id}/send`, { to, cc, subject, body, reminder })
      notify(`Sent to ${to}`)
      onDone()
    })
  }
  return (
    <Dialog title={reminder ? 'Send payment reminder' : `Email ${doc.number}`} wide onClose={onClose}>
      <form onSubmit={send} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="To" error={at('to')}>
            <Input required autoFocus={!to} value={to} onChange={(e) => setTo(e.target.value)} />
          </Field>
          <Field label="Copy to" error={at('cc')}>
            <Input value={cc} onChange={(e) => setCc(e.target.value)} />
          </Field>
        </div>
        <Field label="Subject" error={at('subject')}>
          <Input required value={subject} onChange={(e) => setSubject(e.target.value)} />
        </Field>
        <Field label="Message" hint="The PDF is attached. Replies come to your company email." error={at('body')}>
          <Area required rows={12} value={body} onChange={(e) => setBody(e.target.value)} />
        </Field>
        <FormError error={error} fields={['to', 'cc', 'subject', 'body']} />
        <Button type="submit" look="primary" busy={busy}>
          Send email
        </Button>
      </form>
    </Dialog>
  )
}

export function PaymentDialog({ doc, onClose, onDone }: Props) {
  const pending = doc.total - doc.paid
  const [amount, setAmount] = useState(String(pending / 100))
  const [paid_on, setPaidOn] = useState(today())
  const [method, setMethod] = useState<string>(PAYMENT_METHODS[0])
  const [reference, setReference] = useState('')
  const { busy, error, run } = useAction()
  const at = (f: string) => (error?.field === f ? error.message : undefined)
  const save = (e: FormEvent) => {
    e.preventDefault()
    run(async () => {
      const paise = toPaise(amount)
      if (Number.isNaN(paise)) throw new ApiError(400, 'Enter an amount in rupees, such as 25000.', 'amount')
      await api('POST', `/documents/${doc.id}/payments`, { amount: paise, paid_on, method, reference })
      notify('Payment recorded')
      onDone()
    })
  }
  return (
    <Dialog title="Record payment" onClose={onClose}>
      <form onSubmit={save} className="grid grid-cols-2 gap-4">
        <Field label="Amount (₹)" hint={`₹${rupees(pending)} pending`} error={at('amount')}>
          <Input required autoFocus inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </Field>
        <Field label="Received on" error={at('paid_on')}>
          <Input type="date" required max={today()} value={paid_on} onChange={(e) => setPaidOn(e.target.value)} />
        </Field>
        <Field label="Paid by">
          <Select value={method} onChange={(e) => setMethod(e.target.value)}>
            {PAYMENT_METHODS.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </Select>
        </Field>
        <Field label="Reference" error={at('reference')}>
          <Input placeholder="UTR or cheque no." value={reference} onChange={(e) => setReference(e.target.value)} />
        </Field>
        <div className="col-span-2 space-y-4">
          <FormError error={error} fields={['amount', 'paid_on', 'reference']} />
          <Button type="submit" look="primary" busy={busy}>
            Record payment
          </Button>
        </div>
      </form>
    </Dialog>
  )
}

export function CancelDialog({ doc, onClose, onDone }: Props) {
  const [reason, setReason] = useState('')
  const { busy, error, run } = useAction()
  return (
    <Dialog title={`Cancel invoice ${doc.number}`} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          run(async () => {
            await api('POST', `/documents/${doc.id}/cancel`, { reason })
            notify('Invoice cancelled')
            onDone()
          })
        }}
        className="space-y-4"
      >
        <p className="text-steel-600">The number stays in your records as cancelled and is not used again. This can't be undone.</p>
        <Field label="Reason">
          <Input required autoFocus value={reason} onChange={(e) => setReason(e.target.value)} />
        </Field>
        <FormError error={error} />
        <Button type="submit" look="danger" busy={busy}>
          Cancel invoice
        </Button>
      </form>
    </Dialog>
  )
}
