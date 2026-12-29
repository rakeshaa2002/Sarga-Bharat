import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { User } from '../shared/crm.js'
import type { Database, Queryable } from './db.js'
import { HttpError } from './http.js'

const COOKIE = 'crm_session'
const SESSION_DAYS = 14
export const MIN_PASSWORD = 10

export const sha256 = (s: string) => createHash('sha256').update(s).digest('hex')
export const newToken = () => randomBytes(24).toString('base64url')

const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password.normalize('NFKC'), salt, 32, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (e, key) => (e ? reject(e) : resolve(key))),
  )
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16)
  return `${salt.toString('base64')}:${(await derive(password, salt)).toString('base64')}`
}
async function passwordMatches(password: string, stored: string): Promise<boolean> {
  const [salt, key] = stored.split(':').map((s) => Buffer.from(s, 'base64'))
  return timingSafeEqual(await derive(password, salt), key)
}
export function checkNewPassword(password: unknown): string {
  if (typeof password !== 'string' || password.length < MIN_PASSWORD) throw new HttpError(400, `Use at least ${MIN_PASSWORD} characters.`, 'password')
  if (password.length > 200) throw new HttpError(400, 'That password is too long.', 'password')
  return password
}

/** Counts an attempt under each key and refuses once a key has reached its limit within the window. */
export async function throttle(db: Queryable, limits: Record<string, number>, minutes: number) {
  for (const [key, limit] of Object.entries(limits)) {
    const { rows } = await db.query(`select count(*)::int as n from throttle where key = $1 and at > now() - make_interval(mins => $2)`, [key, minutes])
    if (rows[0].n >= limit) throw new HttpError(429, `Too many attempts. Please wait ${minutes} minutes and try again.`)
  }
  for (const key of Object.keys(limits)) await db.query('insert into throttle (key) values ($1)', [key])
}

function setCookie(res: ServerResponse, value: string, seconds: number) {
  // the development server runs on plain http, where a Secure cookie would be dropped
  const secure = process.env.NODE_ENV === 'development' ? '' : '; Secure'
  res.setHeader('Set-Cookie', `${COOKIE}=${value}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${seconds}${secure}`)
}
const cookieOf = (req: IncomingMessage) => req.headers.cookie?.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([\\w-]+)`))?.[1]

export async function currentUser(req: IncomingMessage, db: Queryable): Promise<User | undefined> {
  const token = cookieOf(req)
  if (!token) return
  const { rows } = await db.query<User>(
    `select u.id, u.name, u.email, u.role, u.active from sessions s join users u on u.id = s.user_id
     where s.token_hash = $1 and s.kind = 'login' and s.expires_at > now() and u.active`,
    [sha256(token)],
  )
  return rows[0]
}

async function startSession(res: ServerResponse, db: Queryable, userId: number) {
  const token = newToken()
  await db.query(`insert into sessions (token_hash, user_id, expires_at) values ($1, $2, now() + make_interval(days => $3))`, [sha256(token), userId, SESSION_DAYS])
  setCookie(res, token, SESSION_DAYS * 86400)
}

const same = (a: string, b: string) => timingSafeEqual(Buffer.from(sha256(a)), Buffer.from(sha256(b)))
const DUMMY = `${Buffer.alloc(16).toString('base64')}:${Buffer.alloc(32).toString('base64')}`

export async function login(res: ServerResponse, db: Database, email: string, password: string, ip: string): Promise<User> {
  await throttle(db, { [`login:${ip}:${email}`]: 8, [`login:${ip}`]: 25, [`login:${email}`]: 60 }, 15)
  let user = (await db.query('select * from users where email = $1', [email])).rows[0]
  if (!user) {
    // The very first sign-in creates the owner's account from the two settings in the hosting account
    const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env
    if (ADMIN_EMAIL && ADMIN_PASSWORD && same(email, ADMIN_EMAIL.trim().toLowerCase()) && same(password, ADMIN_PASSWORD)) {
      const hash = await hashPassword(checkNewPassword(password))
      user = (
        await db.query(
          `insert into users (name, email, password_hash, role) select 'Owner', $1, $2, 'owner' where not exists (select 1 from users) returning *`,
          [email, hash],
        )
      ).rows[0]
    }
  }
  // the same work is done for an unknown address, so response times don't reveal which accounts exist
  const ok = await passwordMatches(password, user?.password_hash ?? DUMMY)
  if (!user || !ok || !user.active) throw new HttpError(401, 'The email or password is not correct.')
  await db.query('delete from throttle where key = $1', [`login:${ip}:${email}`])
  await startSession(res, db, user.id)
  return { id: user.id, name: user.name, email: user.email, role: user.role, active: user.active }
}

export async function logout(req: IncomingMessage, res: ServerResponse, db: Queryable) {
  const token = cookieOf(req)
  if (token) await db.query('delete from sessions where token_hash = $1', [sha256(token)])
  setCookie(res, '', 0)
}

/** Changes a password and signs the person out everywhere else. */
export async function changePassword(res: ServerResponse, db: Database, userId: number, current: string, next: unknown) {
  const { rows } = await db.query('select password_hash from users where id = $1', [userId])
  if (!(await passwordMatches(current, rows[0].password_hash))) throw new HttpError(400, 'The current password is not correct.', 'current')
  await setPassword(db, userId, checkNewPassword(next))
  await startSession(res, db, userId)
}
export async function setPassword(db: Database, userId: number, password: string) {
  const hash = await hashPassword(password)
  await db.tx(async (q) => {
    await q.query('update users set password_hash = $2 where id = $1', [userId, hash])
    await q.query('delete from sessions where user_id = $1', [userId])
  })
}

/** A one-hour link for choosing a new password; undefined when there is no such account. */
export async function resetToken(db: Queryable, email: string): Promise<string | undefined> {
  const { rows } = await db.query('select id from users where email = $1 and active', [email])
  if (!rows[0]) return
  const token = newToken()
  await db.query(`insert into sessions (token_hash, user_id, kind, expires_at) values ($1, $2, 'reset', now() + interval '1 hour')`, [sha256(token), rows[0].id])
  return token
}
export async function redeemResetToken(db: Database, token: string, password: unknown) {
  const next = checkNewPassword(password)
  const { rows } = await db.query(`delete from sessions where token_hash = $1 and kind = 'reset' and expires_at > now() returning user_id`, [sha256(token)])
  if (!rows[0]) throw new HttpError(400, 'This link has expired or was already used. Ask for a new one.')
  await setPassword(db, rows[0].user_id, next)
}
