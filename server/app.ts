import type { IncomingMessage, ServerResponse } from 'node:http'
import { currentUser } from './auth.js'
import { database } from './db.js'
import { documentRoutes } from './documents.js'
import { File, HttpError, readBody, type Context, type Route } from './http.js'
import { itemRoutes } from './items.js'
import { leadRoutes } from './leads.js'
import { overviewRoutes } from './overview.js'
import { peopleRoutes } from './people.js'
import { settingsRoutes } from './settings.js'

const routes: Route[] = [...overviewRoutes, ...peopleRoutes, ...leadRoutes, ...documentRoutes, ...itemRoutes, ...settingsRoutes]

function send(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Robots-Tag', 'noindex')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  if (body instanceof File) {
    res.setHeader('Content-Type', body.type)
    res.setHeader('Content-Disposition', `${body.type === 'application/pdf' ? 'inline' : 'attachment'}; filename="${body.name}"`)
    res.end(body.data)
    return
  }
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(body ?? {}))
}

/** Every /api request comes through here (api/index.ts on Vercel, vite.config.ts in development). */
export async function handle(req: IncomingMessage, res: ServerResponse) {
  try {
    const url = new URL(req.url ?? '/', 'http://localhost')
    const matches = routes.flatMap((r) => {
      const m = url.pathname.match(r.path)
      return m ? [{ r, params: m.slice(1) }] : []
    })
    const found = matches.find(({ r }) => r.method === req.method)
    if (!found) throw new HttpError(matches.length ? 405 : 404, 'There is nothing at this address.')
    if (req.method !== 'GET') {
      // changes are only accepted from this site's own pages: other sites can't send JSON here without permission
      const site = req.headers['sec-fetch-site']
      if ((site && site !== 'same-origin') || !req.headers['content-type']?.startsWith('application/json')) throw new HttpError(403, 'This request was not made from the site.')
    }
    const { r, params } = found
    const db = await database()
    const user = r.access === 'public' ? undefined : await currentUser(req, db)
    if (r.access !== 'public' && !user) throw new HttpError(401, 'Please sign in.')
    if (r.access === 'owner' && user?.role !== 'owner') throw new HttpError(403, 'Only an owner can do this.')
    const body = req.method === 'GET' ? {} : await readBody(req)
    const ip = String(req.headers['x-real-ip'] ?? req.headers['x-forwarded-for'] ?? req.socket?.remoteAddress ?? '').split(',')[0].trim()
    send(res, 200, await r.run({ req, res, db, url, params, body, ip, user } as Context))
  } catch (e) {
    if (e instanceof HttpError) return send(res, e.status, { error: e.message, field: e.field })
    console.error(req.method, req.url?.split('?')[0], e)
    const notSetUp = !process.env.DATABASE_URL && !process.env.POSTGRES_URL && process.env.NODE_ENV === 'production'
    send(res, notSetUp ? 503 : 500, { error: notSetUp ? 'The CRM is not connected to a database yet. The steps are in the README.' : 'Something went wrong on our side. Please try again.' })
  }
}
