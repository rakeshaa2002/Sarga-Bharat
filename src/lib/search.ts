import { bearingProducts, solutionSectors, technologies } from '../data/bearings'
import { NBC_BEARINGS_ID, productCategories } from '../data/catalogue'
import { rangeLabel } from '../data/enquiry'
import { industries } from '../data/industries'
import { machining } from '../data/machining'
import { downloads } from '../data/downloads'
import { finderPath, nbcTools, nbcTypes, type NbcTool } from '../data/nbc'
import { bearingPath, categoryPath, industryPath, routes, sectorPath, technologyPath } from './routes'

export interface SearchEntry {
  id: string
  label: string
  /** shown beside the result, e.g. "Ball bearing" or "Cutting tools" */
  kind: string
  target: string
  keywords: string
}

// extra words people type when looking for each bearing type
const productKeywords: Record<string, string> = {
  'deep-groove-ball': 'radial ball single row sealed shielded nbc',
  'angular-contact-ball': 'combined load pair matched spindle nbc',
  'self-aligning-ball': 'misalignment double row nbc',
  'thrust-ball': 'axial washer nbc',
  'cylindrical-roller': 'radial roller nu nj nbc',
  'spherical-roller': 'heavy misalignment double row barrel nbc',
  'tapered-roller': 'taper cone cup wheel hub nbc',
  'needle-roller': 'needle cage drawn cup compact nbc',
  'spherical-roller-thrust': 'axial heavy thrust nbc',
  'four-row-roller': 'rolling mill multi row heavy nbc',
}

// extra words for each product category and the items in its range
const categoryKeywords: Record<string, string> = {
  [NBC_BEARINGS_ID]: 'bearing ball roller needle thrust authorised distributor dealer',
  'timing-belts-pulleys': 'timing belt pulley synchronous htd std rpp at gt 3m 5m 8m 14m t5 t10 at5 at10 pu polyurethane neoprene taper lock',
  'rack-and-pinion': 'rack pinion gear helical straight spur module hardened ground gantry',
  'pillow-block-bearing-units': 'pillow block plummer mounted bearing unit ucp ucph ucf ucfc ucfl uct ucpa flange take up insert uc',
  'machine-guideways': 'guideway guide way lm linear motion rail block box slide v flat ball roller carriage',
  'cutting-tools': 'cutting tool value tools end mill endmill drill tap thread mill insert pcd cbn carbide hss reamer face mill cutter',
}

// extra words for the NBC tool pages
const toolKeywords: Record<NbcTool['id'], string> = {
  numbers: 'nbc bearing number list part number search catalogue range book case quantity',
  vehicles: 'nbc automotive wheel bearing clutch bike scooter car truck tractor maruti swift tata mahindra hyundai honda hero tvs yamaha ashok leyland model',
  codes: 'nbc suffix prefix zz rss llu 2rs c3 c4 w33 meaning code number system',
  grease: 'nbc lubricant lubrication lithium ap3 gel bearing grease',
}

const familyLabel = { ball: 'Ball bearing', roller: 'Roller bearing', thrust: 'Thrust bearing' } as const

export const searchIndex: SearchEntry[] = [
  ...productCategories.map((c) => ({
    id: `category-${c.id}`,
    label: c.name,
    kind: 'Product range',
    target: categoryPath(c.id),
    keywords: categoryKeywords[c.id] ?? '',
  })),
  ...bearingProducts.map((b) => ({
    id: b.id,
    label: b.name,
    kind: familyLabel[b.family],
    target: bearingPath(b.id),
    keywords: productKeywords[b.id] ?? '',
  })),
  ...productCategories
    .filter((c) => c.id !== NBC_BEARINGS_ID)
    .flatMap((c) =>
      c.range.map((item, i) => ({
        id: `${c.id}-${i}`,
        label: rangeLabel(item),
        kind: c.shortName,
        target: categoryPath(c.id),
        keywords: `${item.text ?? ''} ${(item.points ?? []).join(' ')}`,
      })),
    ),
  ...nbcTools.map((t) => ({
    id: `nbc-${t.id}`,
    label: t.id === 'grease' ? t.title : `NBC ${t.title}`,
    kind: t.id === 'grease' ? 'NBC Bearings' : 'NBC tool',
    target: t.href,
    keywords: toolKeywords[t.id],
  })),
  ...nbcTypes
    .filter((t) => t.extra)
    .map((t) => ({ id: `nbc-type-${t.id}`, label: t.name, kind: 'NBC Bearings', target: finderPath({ type: t.id }), keywords: `nbc ${t.text}` })),
  {
    id: machining.id,
    label: machining.name,
    kind: 'Service',
    target: routes.machining,
    keywords: 'machining job work precision components milling turning contract manufacturing hyperprecision prototype',
  },
  ...machining.services.map((s, i) => ({
    id: `${machining.id}-${i}`,
    label: s.name,
    kind: machining.shortName,
    target: routes.machining,
    keywords: s.points.join(' '),
  })),
  ...solutionSectors.flatMap((s) =>
    s.items.map((item, i) => ({
      id: `${s.id}-${i}`,
      label: item,
      kind: s.tabLabel,
      target: sectorPath(s.id),
      keywords: `${s.tabLabel} ${s.title}`,
    })),
  ),
  ...downloads.map((file) => ({
    id: `download-${file.id}`,
    label: file.title,
    kind: 'PDF download',
    target: `${routes.products}#downloads`,
    keywords: `pdf download brochure catalogue catalog leaflet ${file.label}`,
  })),
  ...technologies.map((t) => ({
    id: t.id,
    label: t.name,
    kind: 'Technology',
    target: technologyPath(t.id),
    keywords: 'specialised technology',
  })),
  ...industries.map((ind) => ({
    id: `industry-${ind.id}`,
    label: `${ind.name} industry`,
    kind: 'Industry',
    target: industryPath(ind.id),
    keywords: ind.text,
  })),
]

const normalise = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

/** A bearing number has a run of digits: 6205, NU 210, UCP205. Sizes such as "5M" or "14 mm" don't. */
const looksLikeNumber = (query: string) => /\d{3}/.test(query.replace(/(\d)[\s-]+(?=\d)/g, '$1'))

/**
 * Matches every typed word against the entry name and keywords; names that start with the query rank first. For
 * something that looks like a bearing number, the first result searches the NBC part number list.
 */
export function searchCatalogue(query: string, limit = 7): SearchEntry[] {
  const q = normalise(query)
  if (!q) return []
  const words = q.split(' ')
  const typed = query.trim()
  const numberEntry: SearchEntry[] = looksLikeNumber(typed)
    ? [{ id: 'nbc-number', label: `Find “${typed}” in NBC part numbers`, kind: 'Part number', target: finderPath({ q: typed }), keywords: '' }]
    : []
  const found = searchIndex
    .map((entry) => {
      const label = normalise(entry.label)
      const haystack = `${label} ${normalise(entry.keywords)}`
      if (!words.every((w) => haystack.includes(w))) return null
      const inLabel = words.every((w) => label.includes(w))
      const score = label.startsWith(q) ? 0 : label.split(' ').some((w) => w.startsWith(words[0])) ? 1 : inLabel ? 2 : 3
      return { entry, score }
    })
    .filter((r): r is { entry: SearchEntry; score: number } => r !== null)
    .sort((a, b) => a.score - b.score)
    .slice(0, limit - numberEntry.length)
    .map((r) => r.entry)
  return [...numberEntry, ...found]
}
