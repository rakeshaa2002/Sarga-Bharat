import { HttpError, number, route, text, whole } from './http.js'
import { findOr404, insert, update } from './leads.js'

const fields = (b: Record<string, unknown>) => {
  const hsn = text(b, 'hsn', 'HSN/SAC', { max: 8 })
  if (hsn && !/^\d{4,8}$/.test(hsn)) throw new HttpError(400, 'An HSN or SAC code has 4 to 8 digits.', 'hsn')
  return {
    name: text(b, 'name', 'A name', { max: 300, required: true }),
    part_no: text(b, 'part_no', 'Part number', { max: 80 }),
    brand: text(b, 'brand', 'Brand', { max: 80 }),
    hsn,
    unit: text(b, 'unit', 'Unit', { max: 12 }) || 'Nos',
    rate: whole(b, 'rate', 'Rate', { max: 1e11, fallback: 0 }),
    gst: Math.round(number(b, 'gst', 'GST', { max: 40, fallback: 18 }) * 100) / 100,
  }
}

export const itemRoutes = [
  route('GET', '/items', 'staff', async (c) => ({ rows: (await c.db.query('select * from items order by lower(name), id limit 5000')).rows })),
  route('POST', '/items', 'staff', (c) => insert(c.db, 'items', fields(c.body))),
  route('PUT', '/items/:id', 'staff', async (c) => {
    const old = await findOr404<{ id: number }>(c.db, 'select id from items where id = $1', c.params[0], 'This item')
    return update(c.db, 'items', old.id, fields(c.body))
  }),
  // documents keep their own copy of each line, so removing an item changes none of them
  route('DELETE', '/items/:id', 'staff', async (c) => {
    await c.db.query('delete from items where id = $1', [c.params[0]])
    return {}
  }),
]
