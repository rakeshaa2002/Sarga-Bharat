import { bearingProducts, solutionSectors, technologies } from './bearings'
import { NBC_BEARINGS_ID, productCategories, type RangeItem } from './catalogue'
import { machining } from './machining'
import { GREASE_INTEREST } from './nbc'

/** Name of a range item as it appears in menus, search and the enquiry form. */
export const rangeLabel = (item: RangeItem) => (item.code ? `${item.name} (${item.code})` : item.name)

/** Fallback choice, also used when a site search finds no match. */
export const OTHER_INTEREST = 'Other / not sure yet'

/** Everything a visitor can ask about, grouped as on the enquiry form. */
export const enquiryGroups = [
  { group: 'Product categories', options: [...productCategories.map((c) => c.name), machining.name] },
  { group: 'Bearings', options: [...bearingProducts.map((b) => b.name), 'Wheel Hub Bearings', 'Clutch Release Bearings', GREASE_INTEREST] },
  ...productCategories
    .filter((c) => c.id !== NBC_BEARINGS_ID)
    .map((c) => ({ group: c.name, options: c.range.map(rangeLabel) })),
  { group: machining.name, options: machining.services.map((s) => s.name) },
  ...solutionSectors.map((s) => ({ group: s.title, options: s.items })),
  { group: 'Specialised bearing technologies', options: technologies.map((t) => t.name) },
  { group: 'Other', options: ['Custom or replacement part', OTHER_INTEREST] },
]
