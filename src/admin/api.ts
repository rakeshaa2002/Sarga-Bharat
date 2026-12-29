import { createContext, useCallback, useContext, useEffect, useState, useSyncExternalStore } from 'react'
import { formatDate, type User } from '../../shared/crm'

export class ApiError extends Error {
  status: number
  /** the form field the message is about */
  field?: string
  constructor(status: number, message: string, field?: string) {
    super(message)
    this.status = status
    this.field = field
  }
}

export async function api<T = unknown>(method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE', path: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  let res: Response
  try {
    res = await fetch(`/api${path}`, { method, signal, headers: method === 'GET' ? undefined : { 'Content-Type': 'application/json' }, body: method === 'GET' ? undefined : JSON.stringify(body ?? {}) })
  } catch (e) {
    if (signal?.aborted) throw e
    throw new ApiError(0, 'No connection. Check the internet and try again.')
  }
  const data = await res.json().catch(() => ({ error: 'The server could not be reached. Please try again.' }))
  if (!res.ok) {
    if (res.status === 401 && path !== '/login') window.dispatchEvent(new Event('crm:signed-out'))
    throw new ApiError(res.status, data.error, data.field)
  }
  return data
}

export const asError = (e: unknown) => (e instanceof ApiError ? e : new ApiError(0, 'Something went wrong. Please try again.'))

/** Loads a record or list and keeps showing the previous one while a newer one is on its way. */
export function useLoad<T>(path: string) {
  const [state, setState] = useState<{ data?: T; error?: ApiError }>({})
  const [turn, setTurn] = useState(0)
  useEffect(() => {
    const stop = new AbortController()
    api<T>('GET', path, undefined, stop.signal)
      .then((data) => setState({ data }))
      .catch((e) => !stop.signal.aborted && setState((s) => ({ ...s, error: asError(e) })))
    return () => stop.abort()
  }, [path, turn])
  const reload = useCallback(() => setTurn((t) => t + 1), [])
  return { ...state, reload }
}

/** A search box value that settles before it is used, so each key press doesn't start a request. */
export function useSettled(value: string, ms = 250) {
  const [settled, setSettled] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setSettled(value), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return settled
}

/** Runs one action at a time and keeps its error for the form to show. */
export function useAction() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<ApiError>()
  const run = useCallback(async <T,>(work: () => Promise<T>): Promise<T | undefined> => {
    setBusy(true)
    setError(undefined)
    try {
      return await work()
    } catch (e) {
      setError(asError(e))
    } finally {
      setBusy(false)
    }
  }, [])
  const clear = useCallback(() => setError(undefined), [])
  return { busy, error, run, clear }
}

/* ---------- short messages at the bottom of the screen ---------- */

export interface Notice {
  id: number
  text: string
  bad?: boolean
}
let notices: Notice[] = []
let nextId = 1
const listeners = new Set<() => void>()
const publish = (next: Notice[]) => {
  notices = next
  listeners.forEach((l) => l())
}
export function notify(text: string, bad = false) {
  const id = nextId++
  publish([...notices.slice(-2), { id, text, bad }])
  setTimeout(() => publish(notices.filter((n) => n.id !== id)), bad ? 8000 : 4000)
}
export const useNotices = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => notices,
  )

/* ---------- who is signed in ---------- */

export interface Session {
  user: User
  people: User[]
  reload: () => void
}
export const SessionContext = createContext<Session | null>(null)
export function useSession() {
  const s = useContext(SessionContext)
  if (!s) throw new Error('useSession must be used inside the signed-in screens')
  return s
}

/* ---------- small formatters ---------- */

export const when = (at: string) => new Date(at).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })
/** The day in India on which something happened: "29 Dec 2026" */
export const day = (at: string) => formatDate(new Date(Date.parse(at) + 5.5 * 3600e3).toISOString().slice(0, 10))
/** "1,250.50" or "1250.5" -> 125050 paise; NaN when it isn't an amount */
export function toPaise(text: string) {
  const s = text.replace(/[,\s₹]/g, '')
  return s === '' ? 0 : /^\d+(\.\d{1,2})?$|^\.\d{1,2}$/.test(s) ? Math.round(Number(s) * 100) : NaN
}
export const fromPaise = (paise: number) => (paise ? String(paise / 100) : '')
/** Digits for wa.me; ten-digit numbers are taken as Indian. */
export function whatsappNumber(phone: string) {
  const digits = phone.replace(/\D/g, '').replace(/^0+/, '')
  return digits.length === 10 ? `91${digits}` : digits
}
