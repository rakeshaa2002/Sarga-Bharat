import { useState, type FormEvent, type ReactNode } from 'react'
import { api, useAction } from '../api'
import { Button, Field, FormError, Input } from '../ui'

function Shell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid min-h-dvh place-items-center bg-navy-950 p-4">
      <main className="w-full max-w-sm rounded-md bg-white p-7 shadow-raised">
        <img src="/images/brand/sarga-bharat-lockup-480.webp" alt="Sarga Bharat Industries" className="h-9 w-auto" />
        <h1 className="mt-6 mb-5 text-[21px] font-bold text-navy-900">{title}</h1>
        {children}
      </main>
    </div>
  )
}

export function SignIn({ onDone }: { onDone: () => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [forgot, setForgot] = useState(false)
  const [sent, setSent] = useState(false)
  const { busy, error, run, clear } = useAction()

  const submit = (e: FormEvent) => {
    e.preventDefault()
    run(async () => {
      if (forgot) {
        await api('POST', '/forgot', { email })
        setSent(true)
      } else {
        await api('POST', '/login', { email, password })
        onDone()
      }
    })
  }
  const swap = () => {
    setForgot(!forgot)
    setSent(false)
    clear()
  }

  return (
    <Shell title={forgot ? 'Forgotten password' : 'Sign in to the CRM'}>
      {sent ? (
        <p className="mb-5 leading-relaxed text-steel-600">If {email} has an account, a link for choosing a new password is on its way. It works for one hour.</p>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <Field label="Email">
            <Input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          {!forgot && (
            <Field label="Password">
              <Input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </Field>
          )}
          <FormError error={error} />
          <Button type="submit" look="primary" busy={busy} className="w-full">
            {forgot ? 'Email me a link' : 'Sign in'}
          </Button>
        </form>
      )}
      <button type="button" onClick={swap} className="mt-4 text-[13.5px] font-medium text-blue-700 hover:underline">
        {forgot ? 'Back to sign in' : 'Forgotten your password?'}
      </button>
    </Shell>
  )
}

/** Opened from the emailed link; the code sits after "#", so it is never sent in an address. */
export function Reset() {
  const [password, setPassword] = useState('')
  const [done, setDone] = useState(false)
  const { busy, error, run } = useAction()
  const submit = (e: FormEvent) => {
    e.preventDefault()
    run(async () => {
      await api('POST', '/reset', { token: window.location.hash.slice(1), password })
      setDone(true)
    })
  }
  return (
    <Shell title={done ? 'Password changed' : 'Choose a new password'}>
      {done ? (
        <a href="/admin" className="font-semibold text-blue-700 hover:underline">
          Sign in with the new password
        </a>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <Field label="New password" hint="At least 10 characters">
            <Input type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          <FormError error={error} />
          <Button type="submit" look="primary" busy={busy} className="w-full">
            Save password
          </Button>
        </form>
      )}
    </Shell>
  )
}
