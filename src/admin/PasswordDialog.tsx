import { useState, type FormEvent } from 'react'
import { api, notify, useAction } from './api'
import { Button, Dialog, Field, FormError, Input } from './ui'

export function PasswordDialog({ onClose }: { onClose: () => void }) {
  const [current, setCurrent] = useState('')
  const [password, setPassword] = useState('')
  const { busy, error, run } = useAction()
  const save = (e: FormEvent) => {
    e.preventDefault()
    run(async () => {
      await api('POST', '/password', { current, password })
      notify('Password changed. Other devices have been signed out.')
      onClose()
    })
  }
  const at = (f: string) => (error?.field === f ? error.message : undefined)
  return (
    <Dialog title="Change password" onClose={onClose}>
      <form onSubmit={save} className="space-y-4">
        <Field label="Current password" error={at('current')}>
          <Input type="password" autoComplete="current-password" required value={current} onChange={(e) => setCurrent(e.target.value)} />
        </Field>
        <Field label="New password" hint="At least 10 characters" error={at('password')}>
          <Input type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <FormError error={error} fields={['current', 'password']} />
        <Button type="submit" look="primary" busy={busy}>
          Change password
        </Button>
      </form>
    </Dialog>
  )
}
