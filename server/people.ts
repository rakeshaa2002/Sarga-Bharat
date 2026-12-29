import type { User } from '../shared/crm.js'
import { changePassword, checkNewPassword, hashPassword, login, logout, resetToken, setPassword, throttle, redeemResetToken } from './auth.js'
import { HttpError, choice, email, flag, route, text } from './http.js'
import { findOr404, insert } from './leads.js'
import { mailReady, sendMail } from './mail.js'
import { loadSettings } from './settings.js'

const SITE = 'https://sargabharatindustries.com'
const COLUMNS = 'id, name, email, role, active'
const secret = (v: unknown) => (typeof v === 'string' ? v.slice(0, 200) : '')

export const peopleRoutes = [
  route('POST', '/login', 'public', async (c) => ({ user: await login(c.res, c.db, email(c.body, 'email', 'Your email', true), secret(c.body.password), c.ip) })),
  route('POST', '/logout', 'public', async (c) => {
    await logout(c.req, c.res, c.db)
    return {}
  }),
  route('GET', '/me', 'staff', async (c) => ({
    user: c.user,
    // names for "assigned to" lists
    people: (await c.db.query<User>(`select ${COLUMNS} from users order by name`)).rows,
  })),
  route('POST', '/password', 'staff', async (c) => {
    await changePassword(c.res, c.db, c.user.id, secret(c.body.current), c.body.password)
    return {}
  }),
  route('POST', '/forgot', 'public', async (c) => {
    const to = email(c.body, 'email', 'Your email', true)
    await throttle(c.db, { [`forgot:${c.ip}`]: 5, [`forgot:${to}`]: 3 }, 60)
    if (!mailReady()) throw new HttpError(503, 'Email is not connected yet, so a link cannot be sent. Ask another owner to set a new password for you.')
    const token = await resetToken(c.db, to)
    if (token) {
      const s = await loadSettings(c.db)
      // the address is fixed, never taken from the request, so a forged one can't redirect the link
      const link = `${process.env.NODE_ENV === 'development' ? 'http://localhost:5173' : SITE}/admin/reset#${token}`
      await sendMail({ to: [to], subject: 'Choose a new CRM password', body: `Open this link within one hour to choose a new password:\n\n${link}\n\nIf you did not ask for this, ignore this email; your password stays the same.`, fromName: s.name })
    }
    return {}
  }),
  route('POST', '/reset', 'public', async (c) => {
    await throttle(c.db, { [`reset:${c.ip}`]: 10 }, 60)
    await redeemResetToken(c.db, secret(c.body.token), c.body.password)
    return {}
  }),

  route('POST', '/users', 'owner', async (c) => {
    const f = {
      name: text(c.body, 'name', 'A name', { max: 120, required: true }),
      email: email(c.body, 'email', 'An email address', true),
      role: choice(c.body, 'role', 'A role', ['owner', 'staff'] as const),
      password_hash: await hashPassword(checkNewPassword(c.body.password)),
    }
    if ((await c.db.query('select 1 from users where email = $1', [f.email])).rows[0]) throw new HttpError(409, 'Someone already signs in with this address.', 'email')
    const { id } = await insert<User>(c.db, 'users', f)
    return { id }
  }),
  route('PATCH', '/users/:id', 'owner', async (c) => {
    const user = await findOr404<User>(c.db, `select ${COLUMNS} from users where id = $1`, c.params[0], 'This person')
    const role = choice(c.body, 'role', 'A role', ['owner', 'staff'] as const, user.role)
    const active = 'active' in c.body ? flag(c.body, 'active') : user.active
    if (user.id === c.user.id && (role !== 'owner' || !active)) throw new HttpError(409, 'You cannot remove your own owner access. Ask another owner to do it.')
    await c.db.query('update users set name = $2, role = $3, active = $4 where id = $1', [user.id, text(c.body, 'name', 'A name', { max: 120 }) || user.name, role, active])
    if (!active) await c.db.query('delete from sessions where user_id = $1', [user.id])
    if (c.body.password) await setPassword(c.db, user.id, checkNewPassword(c.body.password))
    return {}
  }),
]
