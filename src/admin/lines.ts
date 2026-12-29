import { ApiError, fromPaise, toPaise } from './api'
import type { Item, Line } from '../../shared/crm'

/** A document line while it is being typed: figures stay text until they are read. */
export interface DraftLine {
  key: number
  description: string
  part_no: string
  hsn: string
  qty: string
  unit: string
  rate: string
  discount: string
  gst: string
}
let nextKey = 1
export const blankLine = (): DraftLine => ({ key: nextKey++, description: '', part_no: '', hsn: '', qty: '1', unit: 'Nos', rate: '', discount: '', gst: '18' })
export const toDraft = (l: Line): DraftLine => ({ ...l, key: nextKey++, qty: String(l.qty), rate: fromPaise(l.rate), discount: l.discount ? String(l.discount) : '', gst: String(l.gst) })
export const isBlank = (l: DraftLine) => !l.description.trim() && !l.part_no.trim() && !l.rate.trim()

const plain = (s: string) => (s.trim() === '' ? 0 : /^\d+(\.\d+)?$|^\.\d+$/.test(s.replace(/,/g, '').trim()) ? Number(s.replace(/,/g, '')) : NaN)

/** For the running total: anything unreadable counts as zero. */
export const roughLine = (l: DraftLine): Line => {
  const zero = (n: number) => (Number.isFinite(n) ? n : 0)
  return { ...l, qty: zero(plain(l.qty)), rate: zero(toPaise(l.rate)), discount: Math.min(zero(plain(l.discount)), 100), gst: zero(plain(l.gst)) }
}

/** For saving: says which figure can't be read. */
export function readLine(draft: DraftLine, i: number): Line {
  const { description, part_no, hsn, unit } = draft
  const read = (field: 'qty' | 'discount' | 'gst' | 'rate', label: string) => {
    const n = field === 'rate' ? toPaise(draft.rate) : plain(draft[field])
    if (Number.isNaN(n)) throw new ApiError(400, `Item ${i + 1}: ${label} should be a number.`, `lines.${i}.${field}`)
    return n
  }
  return { description, part_no, hsn, unit, qty: read('qty', 'Quantity'), rate: read('rate', 'Rate'), discount: read('discount', 'Discount'), gst: read('gst', 'GST') }
}

export interface Suggestion {
  id: string
  title: string
  note: string
  fill: Partial<DraftLine>
}
export const fromItem = (i: Item): Suggestion => ({
  id: `item-${i.id}`,
  title: i.name,
  note: [i.part_no, i.brand, i.rate ? `₹${i.rate / 100}` : ''].filter(Boolean).join(' · ') || 'Price list',
  fill: { description: i.name, part_no: i.part_no, hsn: i.hsn, unit: i.unit, rate: fromPaise(i.rate), gst: String(i.gst) },
})

// Ball and roller bearings are HSN 8482. Housed units, sleeves and the like fall under other codes, so those are left to fill in.
const BEARING_8482 = ['ball', 'taper-roller', 'cylindrical', 'spherical', 'miniature', 'ball-thrust', 'spherical-thrust', 'two-wheeler-sets', 'cv-sets']

/** NBC's own part numbers (the list behind the website's finder), fetched the first time they are needed. */
export async function findNbc(query: string): Promise<Suggestion[]> {
  if (!/\d{2}/.test(query)) return []
  const [{ findNumbers }, { nbcTypes }] = await Promise.all([import('../lib/nbc-numbers'), import('../data/nbc')])
  return findNumbers(query)
    .matches.slice(0, 7)
    .map((n) => {
      const type = nbcTypes.find((t) => t.id === n.type)!.name.replace(/bearings/, 'bearing').replace(/sleeves$/, 'sleeve').replace(/packs$/, 'pack')
      return {
        id: `nbc-${n.type}-${n.no}`,
        title: `NBC ${n.no}`,
        note: `${type}${n.caseQty ? `, ${n.caseQty} in a case` : ''}`,
        fill: { description: `NBC ${type.charAt(0).toLowerCase()}${type.slice(1)} ${n.no}`, part_no: n.no, hsn: BEARING_8482.includes(n.type) ? '8482' : '', gst: '18' },
      }
    })
}
