import type { IncomingMessage, ServerResponse } from 'node:http'
import type { User } from '../shared/crm.js'
import type { Database } from './db.js'

export class HttpError extends Error {
  status: number
  /** the form field the message is about */
  field?: string
  constructor(status: number, message: string, field?: string) {
    super(message)
    this.status = status
    this.field = field
  }
}

/** A response that isn't JSON. */
export class File {
  type: string
  name: string
  data: Uint8Array | string
  constructor(type: string, name: string, data: Uint8Array | string) {
    this.type = type
    this.name = name
    this.data = data
  }
}

export interface Context {
  req: IncomingMessage
  res: ServerResponse
  db: Database
  url: URL
  params: string[]
  body: Record<string, unknown>
  ip: string
  /** signed-in person; public routes must not use it */
  user: User
}
export type Access = 'public' | 'staff' | 'owner'
export interface Route {
  method: string
  path: RegExp
  access: Access
  run: (c: Context) => unknown
}

/** route('GET', '/leads/:id', ...) where :id is a number and :token is any single part */
export function route(method: string, path: string, access: Access, run: Route['run']): Route {
  return { method, path: new RegExp(`^/api${path.replace(/:id/g, '(\\d{1,9})').replace(/:token/g, '([\\w-]+)')}$`), access, run }
}

const MAX_BODY = 512 * 1024
export async function readBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  let size = 0
  const chunks: Buffer[] = []
  for await (const chunk of req) {
    size += (chunk as Buffer).length
    if (size > MAX_BODY) throw new HttpError(413, 'That is too much text to save at once.')
    chunks.push(chunk as Buffer)
  }
  if (!size) return {}
  try {
    const body = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    if (body && typeof body === 'object' && !Array.isArray(body)) return body
  } catch {
    // falls through to the error below
  }
  throw new HttpError(400, 'The request could not be read.')
}

/* ---------- reading form values ---------- */

type Body = Record<string, unknown>

export function text(b: Body, key: string, label: string, { max = 200, required = false, lines = false } = {}): string {
  const raw = b[key]
  if (raw != null && typeof raw !== 'string') throw new HttpError(400, `${label} is not valid.`, key)
  // control characters have no place in these fields; a new line only where the field has several
  // oxlint-disable-next-line no-control-regex
  const value = (typeof raw === 'string' ? raw : '').replace(/\r\n?/g, '\n').replace(lines ? /[\u0000-\u0009\u000b-\u001f\u007f]/g : /[\u0000-\u001f\u007f]/g, ' ').trim()
  if (required && !value) throw new HttpError(400, `Enter ${label.toLowerCase()}.`, key)
  if (value.length > max) throw new HttpError(400, `${label} is too long (${max} characters at most).`, key)
  return value
}

const EMAIL = /^[^\s@,;<>"()]+@[^\s@,;<>"()]+\.[^\s@,;<>"()]{2,}$/
export function email(b: Body, key: string, label: string, required = false): string {
  const value = text(b, key, label, { max: 254, required }).toLowerCase()
  if (value && !EMAIL.test(value)) throw new HttpError(400, `${label} should look like name@company.com.`, key)
  return value
}
/** Several addresses separated by commas, semicolons or spaces. */
export function emails(b: Body, key: string, label: string, required = false): string[] {
  const list = text(b, key, label, { max: 1000, required }).toLowerCase().split(/[\s,;]+/).filter(Boolean)
  for (const e of list) if (!EMAIL.test(e)) throw new HttpError(400, `"${e}" is not an email address.`, key)
  if (list.length > 10) throw new HttpError(400, `${label}: 10 addresses at most.`, key)
  return list
}

export function number(b: Body, key: string, label: string, { min = 0, max = 1e13, fallback }: { min?: number; max?: number; fallback?: number } = {}): number {
  const raw = b[key] ?? fallback
  if (typeof raw !== 'number' || !Number.isFinite(raw)) throw new HttpError(400, `${label} should be a number.`, key)
  if (raw < min || raw > max) throw new HttpError(400, `${label} should be between ${min} and ${max}.`, key)
  return raw
}
export const whole = (b: Body, key: string, label: string, o: { min?: number; max?: number; fallback?: number } = {}) => Math.round(number(b, key, label, o))
export const flag = (b: Body, key: string) => b[key] === true

export function date(b: Body, key: string, label: string): string | null {
  const value = text(b, key, label, { max: 10 })
  if (!value) return null
  const t = Date.parse(`${value}T00:00:00Z`)
  if (!/^20\d\d-\d\d-\d\d$/.test(value) || Number.isNaN(t) || new Date(t).toISOString().slice(0, 10) !== value) throw new HttpError(400, `${label} is not a valid date.`, key)
  return value
}
export function requiredDate(b: Body, key: string, label: string): string {
  const value = date(b, key, label)
  if (!value) throw new HttpError(400, `Enter ${label.toLowerCase()}.`, key)
  return value
}

export function choice<T extends string>(b: Body, key: string, label: string, options: readonly T[], fallback?: T): T {
  const value = b[key] ?? fallback
  if (!options.includes(value as T)) throw new HttpError(400, `Choose ${label.toLowerCase()}.`, key)
  return value as T
}
/** Id of another record, or null. */
export function reference(b: Body, key: string): number | null {
  const value = b[key]
  if (value == null || value === '') return null
  if (!Number.isInteger(value) || (value as number) < 1 || (value as number) > 2147483647) throw new HttpError(400, 'That record was not found.', key)
  return value as number
}

/** Builds a CSV that spreadsheets open correctly, with values that look like formulas made harmless. */
export function csv(head: string[], rows: unknown[][]): string {
  const cell = (v: unknown) => {
    let s = v == null ? '' : v instanceof Date ? v.toISOString() : String(v)
    if (typeof v === 'string' && /^[=+\-@\t]/.test(s) && !/^\+?[\d\s-]+$/.test(s)) s = `'${s}`
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  return `\uFEFF${[head, ...rows].map((r) => r.map(cell).join(',')).join('\r\n')}\r\n`
}
